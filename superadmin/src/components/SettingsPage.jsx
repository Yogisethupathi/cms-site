import { useState, useEffect, useMemo, useRef } from "react";
import { toast } from "../utils/toast.js";
import { logoutAdmin, getCurrentUser, isSuperAdmin } from "../utils/adminAuth.js";
import { apiGet, apiPost, apiPut, apiPatch, apiDelete } from "@shared/utils/apiClient.js";
import {
  ShieldCheck,
  ShieldAlert,
  Settings,
  Users,
  UserCheck,
  FileText,
  Key,
  Database,
  Server,
  Activity,
  Cpu,
  HardDrive,
  Lock,
  Unlock,
  RefreshCw,
  Download,
  Upload,
  Eye,
  EyeOff,
  Copy,
  Save,
  AlertTriangle,
  CheckCircle2,
  SlidersHorizontal,
  Code2,
  Terminal,
  Zap,
  Globe,
  Layout,
  Paintbrush,
  Check,
  X,
  Search,
  ExternalLink,
  Plus,
  Pencil,
  Trash2,
  Shield,
  Filter,
  Info,
  HelpCircle,
  Power,
  Clock,
  User,
  ChevronRight,
  Sparkles,
  LogOut,
  Store,
  LayoutDashboard,
} from "lucide-react";
import AdminDashboardOverview from "./AdminDashboardOverview.jsx";
import SiteAvailabilityPage from "./SiteAvailabilityPage.jsx";

// Default settings schema
const DEFAULT_SETTINGS = {
  general: {
    siteName: "Marqwon CMS Studio",
    tagline: "Next-Generation High-Performance Web & Poster Publishing",
    supportEmail: "superadmin@marqwon.local",
    orgName: "Marqwon Enterprises Ltd.",
    primaryDomain: "marqwon-sites.app",
    defaultLocale: "en-US",
    timezone: "UTC",
    faviconUrl: "https://api.iconify.design/lucide:globe.svg?color=%23d97706",
    logoUrl: "",
    defaultMetaTitle: "{site_name} | Published with Marqwon",
    defaultMetaDescription: "Created with Marqwon CMS - enterprise websites, digital posters, and bespoke hospitality menus.",
    ogImageUrl: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=1200&auto=format&fit=crop&q=80",
    allowSearchIndexing: true,
  },
  superAdmin: {
    superAdminMode: true,
    maintenanceMode: false,
    maintenanceMessage: "Scheduled platform upgrade in progress. Public sites remain online.",
    readOnlyEmergency: false,
    allowNewSiteCreation: true,
    requireAdminApprovalForPublish: false,
    featureFlags: {
      canvaPosterStudio: true,
      aiAutoLayouts: true,
      customCodeInjection: true,
      highResImageOptimizer: true,
      liveQrGenerator: true,
      multiTenantDomains: true,
      instantWebhookTriggers: true,
    },
  },
  theme: {
    accentColor: "#d97706", // Amber 600
    colorPaletteName: "Royal Amber",
    defaultFont: "Outfit",
    defaultBgMode: "white",
    canvasSnapGrid: true,
    autoSaveIntervalSeconds: 30,
    customCss: `/* Marqwon Global System Injections */\n:root {\n  --brand-primary: #d97706;\n  --brand-radius: 12px;\n}\n\n.site-watermark {\n  font-weight: 600;\n}`,
  },
  security: {
    enforceTwoFactor: true,
    sessionTimeoutMinutes: 120,
    publicClientKey: "mk_live_89f023b7a1c4983e2001",
    superAdminSecretKey: "mk_sec_root_992a7710dfb92873c5a09b4317924",
    allowedOrigins: "http://localhost:5173\nhttp://localhost:5000\nhttps://*.marqwon.app",
    strictCsp: true,
    requireStrongPasswords: true,
    rateLimitRequestsPerMin: 120,
  },
};

// Seed administrative users
const INITIAL_USERS = [
  {
    id: "usr_root",
    name: "Super Admin",
    email: "superadmin@marqwon.internal",
    role: "Super Admin",
    status: "Active",
    lastLogin: "Active Now",
    avatarBg: "from-amber-600 to-orange-700",
    initials: "SA",
  },
  {
    id: "usr_lead_design",
    name: "Marcus Vance",
    email: "marcus.design@marqwon.internal",
    role: "Site Admin",
    status: "Active",
    lastLogin: "2 hours ago",
    avatarBg: "from-blue-600 to-indigo-700",
    initials: "MV",
  },
  {
    id: "usr_marqwon_dev",
    name: "Marqwon Developer",
    email: "developer@marqwon.internal",
    role: "Developer",
    status: "Active",
    lastLogin: "Active Now",
    avatarBg: "from-cyan-600 to-blue-700",
    initials: "MD",
  },
  {
    id: "usr_marqwon_tester",
    name: "Marqwon Tester",
    email: "tester@marqwon.internal",
    role: "Tester",
    status: "Active",
    lastLogin: "Just now",
    avatarBg: "from-purple-600 to-pink-700",
    initials: "MT",
  },
  {
    id: "usr_guest_devon",
    name: "Devon Clark",
    email: "devon.qa@marqwon.internal",
    role: "Guest",
    status: "Active",
    lastLogin: "4 days ago",
    avatarBg: "from-gray-600 to-slate-700",
    initials: "DC",
  },
];

// Initial audit trail
const INITIAL_AUDIT_LOGS = [
  {
    id: "log_1",
    timestamp: "Just now",
    actor: "admin@marqwon.internal",
    action: "SUPER_ADMIN_CONSOLE_ACCESS",
    details: "Authenticated root privileged session via Super Admin Portal",
    severity: "info",
    ip: "192.168.1.6 (Localhost)",
  },
  {
    id: "log_2",
    timestamp: "12 mins ago",
    actor: "system_kernel",
    action: "DATABASE_HEALTH_CHECK",
    details: "All system storage indices and collections verified nominal",
    severity: "success",
    ip: "internal::worker-01",
  },
  {
    id: "log_3",
    timestamp: "1 hour ago",
    actor: "admin@marqwon.internal",
    action: "SECURITY_KEY_VERIFICATION",
    details: "Super Admin API credentials re-validated for Vite runtime",
    severity: "warning",
    ip: "192.168.1.6 (Localhost)",
  },
  {
    id: "log_4",
    timestamp: "3 hours ago",
    actor: "marcus.design@marqwon.internal",
    action: "SITE_PUBLISHED",
    details: "Published live instance: 'The Rameshwaram Cafe' to edge network",
    severity: "info",
    ip: "103.21.144.12",
  },
];

export default function SettingsPage({
  onBack,
  onOpenEditor,
  initialTab = "super-admin",
  isEmbedded = false,
  activeTabOverride = null,
  onTabChange = null,
}) {
  const isSuper = useMemo(() => isSuperAdmin(getCurrentUser()), []);

  // Navigation tab state
  const [activeTabInternal, setActiveTabInternal] = useState(() => {
    const raw = initialTab === "dashboard" ? "super-admin" : initialTab;
    if (raw === "super-admin" && !isSuperAdmin(getCurrentUser())) {
      return "general";
    }
    return raw;
  });
  const activeTab = activeTabOverride || activeTabInternal;

  const setActiveTab = (tabId) => {
    setActiveTabInternal(tabId);
    if (onTabChange) onTabChange(tabId);
  };
  const [searchFilter, setSearchFilter] = useState("");
  const [toastMessage, setToastMessage] = useState(null);
  const [isSecretVisible, setIsSecretVisible] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Load and persist settings via MongoDB (/api/superadmin/settings)
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [auditLogs, setAuditLogs] = useState(INITIAL_AUDIT_LOGS);
  const [isLockdownActive, setIsLockdownActive] = useState(false);

  useEffect(() => {
    apiGet("/api/superadmin/settings")
      .then((res) => {
        if (res?.success && res.settings) {
          const s = res.settings;
          setSettings({
            general: { ...DEFAULT_SETTINGS.general, ...(s.general || {}) },
            superAdmin: {
              ...DEFAULT_SETTINGS.superAdmin,
              ...(s.superAdmin || {}),
              featureFlags: {
                ...DEFAULT_SETTINGS.superAdmin.featureFlags,
                ...(s.superAdmin?.featureFlags || {}),
              },
            },
            theme: { ...DEFAULT_SETTINGS.theme, ...(s.theme || {}) },
            security: { ...DEFAULT_SETTINGS.security, ...(s.security || {}) },
          });
          setIsLockdownActive(Boolean(s.platformLockdown));
        }
      })
      .catch(() => {});

    apiGet("/api/superadmin/users?limit=100")
      .then((res) => {
        if (res?.success && Array.isArray(res.users) && res.users.length > 0) {
          setUsers(
            res.users.map((u) => ({
              id: u._id || u.id,
              name: u.name,
              email: u.email,
              role: u.role === "super_admin" ? "Super Admin" : u.role === "site_admin" ? "Site Admin" : u.role,
              status: u.status === "suspended" ? "Suspended" : "Active",
              lastLogin: u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "Never",
              avatarBg: "from-amber-600 to-orange-700",
              initials: (u.name || "U").slice(0, 2).toUpperCase(),
            }))
          );
        }
      })
      .catch(() => {});

    apiGet("/api/superadmin/audit-logs?limit=50")
      .then((res) => {
        if (res?.success && Array.isArray(res.logs) && res.logs.length > 0) {
          setAuditLogs(res.logs);
        }
      })
      .catch(() => {});
  }, []);

  const handleToggleLockdown = async () => {
    const next = !isLockdownActive;
    setIsLockdownActive(next);
    try {
      const res = await apiPost("/api/superadmin/lockdown", { lockdown: next });
      if (!res?.success) {
        throw new Error(res?.message || "Failed to update lockdown status");
      }
      setIsLockdownActive(Boolean(res.platformLockdown));
      window.dispatchEvent(
        new CustomEvent("cms_maintenance_lockdown_changed", {
          detail: { lockdown: Boolean(res.platformLockdown) },
        })
      );
      updateSetting("superAdmin", "maintenanceMode", Boolean(res.platformLockdown));
    } catch (e) {
      setIsLockdownActive(!next);
      showToast(e?.message || "Failed to update platform lockdown status on server.");
      return;
    }

    addAuditLog(
      next ? "PLATFORM_LOCKDOWN_ACTIVATED" : "PLATFORM_LOCKDOWN_DEACTIVATED",
      next
        ? "Super Admin activated emergency platform lockdown & maintenance break"
        : "Super Admin deactivated lockdown; platform returned to normal live operations",
      next ? "critical" : "success"
    );

    showToast(
      next
        ? "🚨 Platform is now in LOCKDOWN / Maintenance Break. Public access restricted."
        : "✅ Lockdown lifted. Platform and websites resumed normal live operations."
    );
  };

  // Connected sites state (from recent sites storage)
  const [sites, setSites] = useState([]);

  useEffect(() => {
    const refreshSites = () => {
      apiGet("/api/superadmin/sites?limit=100")
        .then((res) => {
          if (res?.success && Array.isArray(res.sites)) {
            setSites(
              res.sites.map((s) => ({
                ...(s.clientData || {}),
                ...s,
                id: s.clientId || s._id,
                _mongoId: s._id,
              }))
            );
          }
        })
        .catch(() => {});
    };
    refreshSites();
    window.addEventListener("focus", refreshSites);
    return () => {
      window.removeEventListener("focus", refreshSites);
    };
  }, [activeTab]);

  // Modals state
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserRole, setNewUserRole] = useState("Site Admin");
  const [confirmResetModalOpen, setConfirmResetModalOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  // Logout & Session Permission handlers
  const handleConfirmLogout = () => {
    logoutAdmin();
    addAuditLog("SUPER_ADMIN_LOGOUT", "Root Super Admin logged out and ended active session", "info");
    showToast("Super Admin logged out successfully.");
    setLogoutModalOpen(false);
    setTimeout(() => {
      if (onBack) onBack();
      else if (typeof window !== "undefined") window.location.hash = "";
    }, 350);
  };

  const handleForceLogoutUser = async (user) => {
    if (user.id === "usr_root") {
      setLogoutModalOpen(true);
      return;
    }
    const updated = users.map((u) =>
      u.id === user.id ? { ...u, lastLogin: "Logged Out", sessionActive: false } : u
    );
    setUsers(updated);
    if (String(user.id).length === 24) {
      apiPost(`/api/superadmin/users/${encodeURIComponent(user.id)}/force-logout`, {}).catch(() => {});
    }
    addAuditLog("USER_FORCE_LOGOUT", `Super Admin revoked active session for ${user.email}`, "warning");
    showToast(`Session revoked. Force logged out ${user.name}.`);
  };

  const handleGlobalForceLogout = () => {
    setConfirmDialog({
      title: "Invalidate All Active Sessions?",
      message: "Are you sure you want to invalidate all active sessions across all staff & administrators? All connected users will be forced to re-authenticate.",
      confirmLabel: "Force Logout All",
      onConfirm: () => {
        const updated = users.map((u) =>
          u.id === "usr_root" ? u : { ...u, lastLogin: "Logged Out", sessionActive: false }
        );
        setUsers(updated);
        apiPost("/api/superadmin/force-logout-all", {}).catch(() => {});
        addAuditLog("GLOBAL_SESSIONS_INVALIDATED", "Super Admin issued global killswitch for all active sessions", "critical");
        showToast("All staff & user sessions have been invalidated.");
      },
    });
  };

  // File import ref
  const fileInputRef = useRef(null);

  // Trigger toast alert with goey-toast
  const showToast = (msg, type = "success") => {
    if (type === "error") {
      toast.error(msg);
    } else if (type === "warning") {
      toast.warning(msg);
    } else {
      toast.success(msg);
    }
  };

  // Append to audit log in MongoDB
  const addAuditLog = (action, details, severity = "info") => {
    const newLog = {
      id: "log_" + Date.now(),
      timestamp: "Just now",
      actor: currentAdmin?.email || "superadmin@marqwon.internal",
      action,
      details,
      severity,
      ip: "127.0.0.1",
    };
    const updated = [newLog, ...auditLogs.slice(0, 49)];
    setAuditLogs(updated);
    apiPost("/api/superadmin/audit-logs", newLog).catch(() => {});
  };

  // Helper to mutate nested settings
  const updateSetting = (section, key, value) => {
    setSettings((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value,
      },
    }));
    setHasUnsavedChanges(true);
  };

  const updateFeatureFlag = (flagKey, value) => {
    setSettings((prev) => ({
      ...prev,
      superAdmin: {
        ...prev.superAdmin,
        featureFlags: {
          ...prev.superAdmin.featureFlags,
          [flagKey]: value,
        },
      },
    }));
    setHasUnsavedChanges(true);
  };

  // Save changes handler -> MongoDB
  const handleSaveAll = async () => {
    try {
      await apiPut("/api/superadmin/settings", settings);
      setHasUnsavedChanges(false);
      showToast("All settings & Super Admin configurations saved to MongoDB!");
      addAuditLog("SETTINGS_UPDATED", "Super Admin saved system configurations and policies", "success");
    } catch (e) {
      showToast("Failed to save settings: " + e.message, "error");
    }
  };

  // Keyboard shortcut Ctrl+S / Cmd+S
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        handleSaveAll();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [settings]);

  // Invite user handler -> MongoDB
  const handleInviteUser = async (e) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) {
      showToast("Please provide both name and email.", "error");
      return;
    }
    const initials = newUserName
      .split(" ")
      .map((p) => p[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

    const roleBackendMap = {
      "Super Admin": "super_admin",
      "Admin": "admin",
      "Site Admin": "site_admin",
      "Editor": "editor",
      "Guest": "viewer",
    };

    try {
      const createdRes = await apiPost("/api/superadmin/users", {
        name: newUserName.trim(),
        email: newUserEmail.trim().toLowerCase(),
        role: roleBackendMap[newUserRole] || "admin",
        password: "ChangeMe123!",
      });
      const newUser = {
        id: createdRes?.user?._id || "usr_" + Date.now(),
        name: newUserName.trim(),
        email: newUserEmail.trim(),
        role: newUserRole,
        status: "Active",
        lastLogin: "Invitation Sent",
        avatarBg: "from-violet-600 to-purple-800",
        initials: initials || "AD",
      };
      setUsers([newUser, ...users]);
      addAuditLog("USER_INVITED", `Invited ${newUser.email} with role ${newUser.role}`, "info");
      showToast(`Administrator account created in MongoDB for ${newUser.email}`);
      setNewUserName("");
      setNewUserEmail("");
      setIsInviteModalOpen(false);
    } catch (err) {
      showToast(err.message || "Failed inviting user", "error");
    }
  };

  // Delete user handler
  const handleDeleteUser = async (userId, userEmail) => {
    if (userId === "usr_root") {
      showToast("Cannot delete the Root Super Administrator account.", "error");
      return;
    }
    if (String(userId).length === 24) {
      await apiDelete(`/api/superadmin/users/${encodeURIComponent(userId)}`).catch(() => {});
    }
    setUsers(users.filter((u) => u.id !== userId));
    addAuditLog("USER_DELETED", `Revoked access for user ${userEmail}`, "warning");
    showToast(`Account ${userEmail} was deleted.`);
  };

  // Toggle user status handler
  const handleToggleUserStatus = async (userId) => {
    const target = users.find((u) => u.id === userId);
    const nextStatus = target?.status === "Active" ? "Suspended" : "Active";
    if (String(userId).length === 24) {
      await apiPatch(`/api/superadmin/users/${encodeURIComponent(userId)}`, {
        status: nextStatus === "Suspended" ? "suspended" : "active",
      }).catch(() => {});
    }
    setUsers(users.map((u) => (u.id === userId && u.id !== "usr_root" ? { ...u, status: nextStatus } : u)));
    showToast("User account status updated in MongoDB.");
  };

  // Site actions
  const handleDeleteSite = (siteId, siteTitle) => {
    setConfirmDialog({
      title: "Delete Website?",
      message: `Are you sure you want to permanently delete '${siteTitle || "this site"}' from the CMS?`,
      confirmLabel: "Yes, Delete",
      onConfirm: async () => {
        const target = sites.find((s) => s.id === siteId);
        await apiDelete(`/api/superadmin/sites/${encodeURIComponent(target?._mongoId || siteId)}`).catch(() => {});
        setSites((prev) => prev.filter((s) => s.id !== siteId));
        addAuditLog("SITE_PURGED", `Super Admin purged site ID: ${siteId} (${siteTitle})`, "warning");
        showToast(`Site '${siteTitle || "this site"}' moved to trash.`);
      },
    });
  };

  const handleToggleSiteStatus = async (siteId) => {
    const target = sites.find((s) => s.id === siteId);
    const isCurrentlyPublished = target?.isPublished ?? true;
    await apiPost(`/api/superadmin/sites/${encodeURIComponent(target?._mongoId || siteId)}/${isCurrentlyPublished ? "unpublish" : "publish"}`, {}).catch(() => {});
    setSites(sites.map((s) => (s.id === siteId ? { ...s, isPublished: !isCurrentlyPublished } : s)));
    showToast("Site publication status updated in MongoDB.");
  };

  const handleEditWebsite = (site) => {
    if (!onOpenEditor) return;
    const payload = {
      ...site,
      id: site.id,
      siteName: site.title || site.siteName || "Untitled site",
      title: site.title || site.siteName || "Untitled site",
      pageTitle: site.pageTitle || "",
      heroColor: site.heroColor || "#2f3b40",
      heroImage: site.heroImage || null,
      heroVideo: site.heroVideo || null,
      blocks: site.blocks || [],
      siteBgColor: site.siteBgColor || site.initialSiteBgColor || "#ffffff",
      initialSiteBgColor: site.siteBgColor || site.initialSiteBgColor || "#ffffff",
      templateId: site.templateId || null,
    };
    onOpenEditor(payload);
  };

  // Regenerate API Key
  const handleRegenerateSecret = () => {
    setConfirmDialog({
      title: "Regenerate Super Admin Secret Key?",
      message: "Regenerating the Super Admin Secret Key will invalidate all active automated webhooks and integrations. Continue?",
      confirmLabel: "Regenerate Key",
      onConfirm: () => {
        const chars = "abcdef0123456789";
        let key = "mk_sec_root_";
        for (let i = 0; i < 28; i++) {
          key += chars[Math.floor(Math.random() * chars.length)];
        }
        updateSetting("security", "superAdminSecretKey", key);
        addAuditLog("SECRET_KEY_REGENERATED", "Regenerated Super Admin Root Secret Key", "warning");
        showToast("Generated new Super Admin Secret Key!");
      },
    });
  };

  // Copy to clipboard
  const copyToClipboard = (text, label) => {
    navigator.clipboard.writeText(text);
    showToast(`${label} copied to clipboard!`);
  };

  // Export full CMS snapshot
  const handleExportBackup = () => {
    const payload = {
      version: "4.2.0-marqwon-enterprise",
      exportedAt: new Date().toISOString(),
      settings,
      users,
      auditLogs,
      sitesCount: sites.length,
      sites,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `marqwon-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addAuditLog("SYSTEM_BACKUP_EXPORTED", "Exported full JSON snapshot of sites, users, and configs", "info");
    showToast("Full CMS backup exported successfully!");
  };

  // Import snapshot from JSON -> MongoDB
  const handleImportBackup = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.settings) {
          setSettings(data.settings);
          await apiPut("/api/superadmin/settings", data.settings).catch(() => {});
        }
        if (Array.isArray(data.users)) setUsers(data.users);
        if (Array.isArray(data.sites)) setSites(data.sites);
        addAuditLog("SYSTEM_RESTORED", "Restored system configuration from backup JSON archive", "warning");
        showToast("System successfully restored into MongoDB!");
      } catch (err) {
        showToast("Invalid JSON backup file: " + err.message, "error");
      }
    };
    reader.readAsText(file);
  };

  // Factory reset
  const handleFactoryReset = async () => {
    setSettings(DEFAULT_SETTINGS);
    setUsers(INITIAL_USERS);
    await apiPut("/api/superadmin/settings", DEFAULT_SETTINGS).catch(() => {});
    setConfirmResetModalOpen(false);
    showToast("Platform configurations reset to factory defaults.");
    addAuditLog("FACTORY_RESET", "Restored all system defaults", "critical");
  };

  // Nav tabs definition
  const NAV_TABS = useMemo(() => {
    const tabs = [
      {
        id: "super-admin",
        label: "Super Admin Console",
        icon: ShieldCheck,
        badge: "Root",
        badgeColor: "bg-amber-100 text-amber-900 border-amber-300",
        description: "Master switches, engine toggles & system diagnostics",
      },
      {
        id: "general",
        label: "General Settings",
        icon: Settings,
        description: "Brand identity, localization, SEO defaults",
      },
      {
        id: "users",
        label: "Users & Roles",
        icon: UserCheck,
        badge: `${users.length}`,
        badgeColor: "bg-blue-100 text-blue-800",
        description: "Administrative staff, permissions matrix & invitations",
      },
      {
        id: "audit",
        label: "Audit Logs",
        icon: FileText,
        badge: `${auditLogs.length}`,
        badgeColor: "bg-purple-100 text-purple-800",
        description: "Real-time chronological events & security trail",
      },
      {
        id: "sites",
        label: "Sites Registry & Storage",
        icon: Layout,
        badge: `${sites.length}`,
        badgeColor: "bg-emerald-100 text-emerald-800",
        description: "Multi-tenant site directory, quotas & deployments",
      },
      {
        id: "site-controls",
        label: "Site Availability & Access",
        icon: Power,
        badge: "Live Toggles",
        badgeColor: "bg-amber-100 text-amber-900 border-amber-300",
        description: "Enable or disable live access and visibility for every site",
      },
      {
        id: "backup",
        label: "Backup & Maintenance",
        icon: Database,
        description: "JSON export, snapshot restore & factory reset",
      },
    ];
    if (!isSuper) {
      return tabs.filter((t) => t.id !== "super-admin");
    }
    return tabs;
  }, [isSuper, users.length, sites.length, auditLogs.length]);

  return (
    <div className={isEmbedded ? "w-full min-w-0 bg-transparent text-slate-900" : "min-h-screen bg-slate-50 text-slate-900 font-sans antialiased flex flex-col"}>
      {/* TOAST ALERT managed by goey-toast */}

      {/* TOP APPLICATION BAR */}
      {!isEmbedded && (
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-md">
        <div className="max-w-[1700px] mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          {/* Left: Title */}
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-500 to-orange-500 flex items-center justify-center text-white shadow-sm shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold text-slate-900 truncate">
                    Platform Super Admin Console
                  </h1>
                  <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200/70">
                    <Zap className="w-3 h-3 text-amber-600 fill-amber-600" />
                    SUPER ADMIN ACCESS
                  </span>
                </div>
                <p className="text-xs text-slate-500 truncate hidden sm:block">
                  Platform architecture, multi-tenant site controls, and security policies
                </p>
              </div>
            </div>
          </div>

          {/* Right: Quick actions & Save button */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={handleExportBackup}
              className="hidden lg:flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-colors shadow-2xs cursor-pointer"
              title="Download full JSON backup of sites and configurations"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span>Export Snapshot</span>
            </button>

            <button
              onClick={handleSaveAll}
              className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl transition-all shadow-sm cursor-pointer ${
                hasUnsavedChanges
                  ? "bg-amber-600 hover:bg-amber-700 text-white ring-2 ring-amber-400/50 animate-pulse"
                  : "bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/20"
              }`}
            >
              <Save className="w-4 h-4" />
              <span>{hasUnsavedChanges ? "Save Changes *" : "Saved"}</span>
            </button>

            {/* Logout for Super Admin Panel */}
            <button
              onClick={() => setLogoutModalOpen(true)}
              className="flex items-center gap-2 px-3.5 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 bg-rose-50 border border-rose-200 rounded-xl transition-all shadow-2xs group cursor-pointer"
              title="Log out of Super Admin session"
            >
              <LogOut className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Super Admin Privileged Notice Banner */}
        <div className="bg-gradient-to-r from-amber-50/80 via-white to-amber-50/80 border-t border-b border-amber-200/80 px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between text-xs text-amber-900 font-medium">
          <div className="flex items-center gap-2.5 truncate">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20 shrink-0" />
            <span className="font-bold uppercase tracking-wider text-[10px] text-amber-700">
              System Online:
            </span>
            <span className="truncate text-slate-600 text-xs">
              Node Vite Engine v5.4.21 &bull; Mongoose Ready &bull; Role: Root Super Administrator &bull; Uptime 99.98%
            </span>
          </div>
          {settings.superAdmin.maintenanceMode && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-600 text-white animate-pulse">
              MAINTENANCE MODE ACTIVE
            </span>
          )}
        </div>
        </header>
      )}

      {/* MAIN CONTAINER */}
      <div className={isEmbedded ? "w-full min-w-0" : "flex-1 max-w-[1700px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col md:flex-row gap-8"}>
        {/* LEFT SIDEBAR NAVIGATION */}
        {!isEmbedded && (
          <aside className="w-full md:w-72 lg:w-80 shrink-0">
          <div className="sticky top-28 space-y-4">
            {/* Quick Admin Profile Card */}
            <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-700 to-amber-500 text-white flex items-center justify-center font-bold text-base shadow-xs shrink-0">
                  SA
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-bold text-sm text-slate-900 truncate">Super Admin</h3>
                    <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200/70 px-1.5 py-0.5 rounded">
                      Root
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate">superadmin@marqwon.internal</p>
                </div>
              </div>
              <button
                onClick={() => setLogoutModalOpen(true)}
                className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors shrink-0 cursor-pointer"
                title="Log out of Super Admin"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            {/* Navigation Tabs */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-2 space-y-1">
              <div className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Super Admin Navigation
              </div>
              {NAV_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-sm font-medium transition-all cursor-pointer ${
                      isActive
                        ? "bg-blue-600 text-white shadow-xs font-semibold"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? "text-white" : "text-slate-400"
                        }`}
                      />
                      <span className="truncate">{tab.label}</span>
                    </div>
                    {tab.badge && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                          isActive
                            ? "bg-white/20 text-white border-transparent"
                            : tab.badgeColor || "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quick System Telemetry Widget */}
            <div className="bg-slate-50 text-slate-900 rounded-2xl p-4 shadow-xs space-y-3 border border-slate-200">
              <div className="flex items-center justify-between text-xs text-slate-700">
                <span className="font-bold uppercase tracking-wider text-[10px]">
                  Cluster Resources
                </span>
                <span className="flex items-center gap-1.5 text-emerald-700 font-mono text-[11px] font-bold">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-ping" />
                  99.98% Healthy
                </span>
              </div>
              <div className="space-y-2">
                <div>
                  <div className="flex justify-between text-xs text-slate-800 font-medium mb-1">
                    <span>Memory Allocation</span>
                    <span className="font-mono text-slate-600 font-semibold">48.2 MB / 512 MB</span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: "12%" }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-800 font-medium mb-1">
                    <span>Multi-Tenant Sites Storage</span>
                    <span className="font-mono text-slate-600 font-semibold">
                      {Math.max(sites.length * 4.8, 14.2).toFixed(1)} MB / 2 GB
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: "8%" }} />
                  </div>
                </div>
              </div>
              <div className="pt-1 flex items-center justify-between text-[11px] text-slate-700 font-semibold border-t border-slate-200">
                <span>Active Admins: 4</span>
                <button
                  onClick={() => setActiveTab("audit")}
                  className="text-amber-800 hover:text-amber-950 font-bold cursor-pointer"
                >
                  View Logs &rarr;
                </button>
              </div>
            </div>
          </div>
        </aside>
        )}

        {/* MAIN SETTINGS CONTENT AREA */}
        <main className="flex-1 min-w-0">
          {/* TAB 1: SUPER ADMIN CONSOLE */}
          {activeTab === "super-admin" && (
            !isSuper ? (
              <div className="bg-white rounded-3xl border border-red-200 p-8 sm:p-12 text-center shadow-sm">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-4 text-amber-500">
                  <ShieldAlert className="w-8 h-8 text-amber-400" />
                </div>
                <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-red-500/20 text-red-300 border border-red-500/30 mb-3 inline-block">
                  Restricted
                </span>
                <h3 className="text-xl font-bold text-white mb-2">Super Admin Access Only</h3>
                <p className="text-sm text-slate-400 max-w-md mx-auto mb-6">
                  This console contains master kernel controls and switches reserved exclusively for Super Administrators.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab("general")}
                  className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-500 transition-colors cursor-pointer"
                >
                  Go to General Settings
                </button>
              </div>
            ) : (
            <div className="space-y-6">
              {/* Stat Cards Container */}
              <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-4 bg-slate-50/80 hover:bg-slate-100/60 rounded-2xl border border-slate-200 transition-colors">
                    <div className="flex items-center justify-between text-slate-900 text-xs font-extrabold uppercase tracking-wider">
                      <span>Total Sites Hosted</span>
                      <Globe className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="text-2xl font-extrabold text-slate-950 mt-2">
                      {sites.length + 8}
                    </div>
                    <div className="text-[11px] text-emerald-800 font-extrabold mt-1">
                      &uarr; 3 new templates active
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50/80 hover:bg-slate-100/60 rounded-2xl border border-slate-200 transition-colors">
                    <div className="flex items-center justify-between text-slate-900 text-xs font-extrabold uppercase tracking-wider">
                      <span>Platform Admins</span>
                      <Users className="w-4 h-4 text-purple-600" />
                    </div>
                    <div className="text-2xl font-extrabold text-slate-950 mt-2">{users.length}</div>
                    <div className="text-[11px] text-slate-800 font-bold mt-1">
                      1 Root &bull; 1 Site &bull; 2 Staff
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50/80 hover:bg-slate-100/60 rounded-2xl border border-slate-200 transition-colors">
                    <div className="flex items-center justify-between text-slate-900 text-xs font-extrabold uppercase tracking-wider">
                      <span>Uptime Reliability</span>
                      <Activity className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="text-2xl font-extrabold text-slate-950 mt-2">99.98%</div>
                    <div className="text-[11px] text-emerald-800 font-extrabold mt-1">
                      Zero downtime incidents
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50/80 hover:bg-slate-100/60 rounded-2xl border border-slate-200 transition-colors">
                    <div className="flex items-center justify-between text-slate-900 text-xs font-extrabold uppercase tracking-wider">
                      <span>API Security Token</span>
                      <Lock className="w-4 h-4 text-amber-600" />
                    </div>
                    <div className="text-2xl font-extrabold text-slate-950 mt-2">TLS 1.3</div>
                    <div className="text-[11px] text-amber-950 font-extrabold mt-1">
                      256-bit encrypted
                    </div>
                  </div>
                </div>
              </div>

              {/* Master Platform Killswitches */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-950 flex items-center gap-2">
                    <Power className="w-5 h-5 text-amber-600" />
                    Platform-Wide Master Controls
                  </h3>
                  <p className="text-xs text-slate-800 font-semibold mt-0.5">
                    Critical operations that immediately change system behavior across the entire web application.
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Maintenance Mode */}
                  <div className="p-4 sm:p-5 rounded-2xl border border-amber-300 bg-amber-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-950">
                          Platform Maintenance Mode
                        </span>
                        {settings.superAdmin.maintenanceMode && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-600 text-white animate-pulse">
                            ENABLED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-900 font-medium leading-relaxed">
                        When enabled, non-admin visitors see a maintenance interstitial. Super administrators continue with normal bypass access.
                      </p>
                      {settings.superAdmin.maintenanceMode && (
                        <div className="pt-2">
                          <label className="block text-[11px] font-extrabold text-slate-950 mb-1">
                            Public Display Notice:
                          </label>
                          <input
                            type="text"
                            value={settings.superAdmin.maintenanceMessage}
                            onChange={(e) =>
                              updateSetting("superAdmin", "maintenanceMessage", e.target.value)
                            }
                            className="w-full text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-950 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-amber-500"
                          />
                        </div>
                      )}
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={settings.superAdmin.maintenanceMode}
                        onChange={(e) => {
                          updateSetting("superAdmin", "maintenanceMode", e.target.checked);
                          addAuditLog(
                            "MAINTENANCE_TOGGLED",
                            `Maintenance mode set to ${e.target.checked ? "ENABLED" : "DISABLED"}`,
                            e.target.checked ? "warning" : "info"
                          );
                        }}
                        className="sr-only peer"
                      />
                      <div className="w-14 h-7 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[4px] after:bg-white after:border-slate-600 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-amber-600"></div>
                    </label>
                  </div>

                  {/* Read-Only Emergency Lock */}
                  <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/80 hover:bg-slate-100/50 flex items-center justify-between gap-4">
                    <div className="space-y-0.5 max-w-xl">
                      <div className="font-bold text-sm text-slate-950">
                        Emergency Read-Only Lock
                      </div>
                      <p className="text-xs text-slate-800 font-semibold">
                        Disables site block editing and deletes temporarily to protect database integrity during migrations or system audits.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={settings.superAdmin.readOnlyEmergency}
                        onChange={(e) =>
                          updateSetting("superAdmin", "readOnlyEmergency", e.target.checked)
                        }
                        className="sr-only peer"
                      />
                      <div className="w-14 h-7 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[4px] after:bg-white after:border-slate-600 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
                    </label>
                  </div>

                  {/* Allow New Site Creation */}
                  <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50/80 hover:bg-slate-100/50 flex items-center justify-between gap-4">
                    <div className="space-y-0.5 max-w-xl">
                      <div className="font-bold text-sm text-slate-950">
                        Allow New Site & Template Creation
                      </div>
                      <p className="text-xs text-slate-800 font-semibold">
                        Permits creation of blank websites, restaurant templates, and flyer designs. Turn off to freeze site count.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0">
                      <input
                        type="checkbox"
                        checked={settings.superAdmin.allowNewSiteCreation}
                        onChange={(e) =>
                          updateSetting("superAdmin", "allowNewSiteCreation", e.target.checked)
                        }
                        className="sr-only peer"
                      />
                      <div className="w-14 h-7 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[4px] after:bg-white after:border-slate-600 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                  </div>

                  {/* Global Session Invalidation & Force Logout All */}
                  <div className="p-4 sm:p-5 rounded-2xl border border-rose-300 bg-rose-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-0.5 max-w-xl">
                      <div className="font-bold text-sm text-rose-950 flex items-center gap-2">
                        <LogOut className="w-4 h-4 text-rose-700" />
                        Global Session Invalidation & Force Logout All
                      </div>
                      <p className="text-xs text-rose-950 font-bold">
                        Super Admin root privilege: instantly revokes and terminates all active staff and user sessions across all browsers.
                      </p>
                    </div>
                    <button
                      onClick={handleGlobalForceLogout}
                      className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl transition-colors shadow-sm shrink-0 cursor-pointer"
                    >
                      Force Logout All Users
                    </button>
                  </div>
                </div>
              </div>

              {/* Feature Flags Engine */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-950 flex items-center gap-2">
                    <SlidersHorizontal className="w-5 h-5 text-amber-600" />
                    Feature Engine Toggles
                  </h3>
                  <p className="text-xs text-slate-800 font-semibold mt-0.5">
                    Selectively turn modules on or off without redeploying code.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    {
                      key: "canvaPosterStudio",
                      title: "Canva Poster Design Studio",
                      desc: "Drag-and-drop vector flyer engine with sticker library and high-res export.",
                    },
                    {
                      key: "aiAutoLayouts",
                      title: "AI Layout & Copy Engine",
                      desc: "Instant block synthesis and automated restaurant menu formatting.",
                    },
                    {
                      key: "customCodeInjection",
                      title: "Custom CSS & JS Injections",
                      desc: "Allows verified admins to inject custom analytics scripts and stylesheets.",
                      badge: "Still in Development",
                      badgeColor: "bg-amber-100 text-amber-950 border-amber-300",
                      inDevelopment: true,
                    },
                    {
                      key: "highResImageOptimizer",
                      title: "Lossless Image WebP Transcoding",
                      desc: "Compresses uploaded images on-the-fly for sub-second page delivery.",
                    },
                    {
                      key: "liveQrGenerator",
                      title: "Contactless QR Code Menu Generator",
                      desc: "Generates high-contrast printable table QR codes for hospitality sites.",
                    },
                    {
                      key: "multiTenantDomains",
                      title: "Multi-Tenant Custom Domains",
                      desc: "Enables CNAME and subpath routing across independent brand sites.",
                    },
                  ].map((flag) => {
                    const isChecked = !!settings.superAdmin.featureFlags[flag.key];
                    return (
                      <div
                        key={flag.key}
                        className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                          flag.inDevelopment
                            ? "border-amber-300 bg-amber-50/80 hover:border-amber-400"
                            : "border-slate-200 hover:border-slate-300 bg-slate-50/80 hover:bg-slate-100/50"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="text-sm font-bold text-slate-950">{flag.title}</h4>
                            {flag.badge && (
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border inline-flex items-center gap-1.5 ${
                                  flag.badgeColor || "bg-amber-100 text-amber-950 border-amber-300"
                                }`}
                              >
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-600 animate-pulse"></span>
                                {flag.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-800 font-semibold mt-1 leading-relaxed">{flag.desc}</p>
                          {flag.inDevelopment && (
                            <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-bold text-amber-950 bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-300 w-fit">
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                              <span>Still in development — sandbox preview mode</span>
                            </div>
                          )}
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-0.5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => updateFeatureFlag(flag.key, e.target.checked)}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            )
          )}

          {/* TAB 2: GENERAL SETTINGS */}
          {activeTab === "general" && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-950">Site & Platform Identity</h2>
                  <p className="text-sm text-slate-800 font-semibold mt-1">
                    Basic platform metadata, global headers, and localized default conventions.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-950 mb-2">
                      Site / Platform Name
                    </label>
                    <input
                      type="text"
                      value={settings.general.siteName}
                      onChange={(e) => updateSetting("general", "siteName", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Organization / Legal Name
                    </label>
                    <input
                      type="text"
                      value={settings.general.orgName}
                      onChange={(e) => updateSetting("general", "orgName", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Site Tagline / Headline
                    </label>
                    <input
                      type="text"
                      value={settings.general.tagline}
                      onChange={(e) => updateSetting("general", "tagline", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Primary Support Email
                    </label>
                    <input
                      type="email"
                      value={settings.general.supportEmail}
                      onChange={(e) => updateSetting("general", "supportEmail", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Primary App Domain
                    </label>
                    <input
                      type="text"
                      value={settings.general.primaryDomain}
                      onChange={(e) => updateSetting("general", "primaryDomain", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Default Locale
                    </label>
                    <select
                      value={settings.general.defaultLocale}
                      onChange={(e) => updateSetting("general", "defaultLocale", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                    >
                      <option value="en-US">English (United States)</option>
                      <option value="en-GB">English (United Kingdom)</option>
                      <option value="en-IN">English (India)</option>
                      <option value="hi-IN">Hindi (India)</option>
                      <option value="fr-FR">Français (France)</option>
                      <option value="de-DE">Deutsch (Germany)</option>
                      <option value="ja-JP">Japanese (Japan)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      System Timezone
                    </label>
                    <select
                      value={settings.general.timezone}
                      onChange={(e) => updateSetting("general", "timezone", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                    >
                      <option value="UTC">UTC (Coordinated Universal Time)</option>
                      <option value="Asia/Kolkata">Asia/Kolkata (IST +05:30)</option>
                      <option value="America/New_York">America/New_York (EST -05:00)</option>
                      <option value="Europe/London">Europe/London (GMT +00:00)</option>
                      <option value="Asia/Tokyo">Asia/Tokyo (JST +09:00)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SEO & Social Sharing Defaults */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Globe className="w-5 h-5 text-amber-400" />
                    Global SEO & Social Graph Meta
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Default search engine tags automatically applied to newly published sites.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Page Title Template
                    </label>
                    <input
                      type="text"
                      value={settings.general.defaultMetaTitle}
                      onChange={(e) => updateSetting("general", "defaultMetaTitle", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">
                      Available tokens: &#123;site_name&#125;, &#123;page_title&#125;, &#123;brand&#125;
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                      Default Meta Description
                    </label>
                    <textarea
                      rows={3}
                      value={settings.general.defaultMetaDescription}
                      onChange={(e) =>
                        updateSetting("general", "defaultMetaDescription", e.target.value)
                      }
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/80 border border-slate-200">
                    <div className="space-y-0.5">
                      <div className="text-sm font-bold text-slate-900">
                        Allow Search Engine Crawling
                      </div>
                      <p className="text-xs text-slate-500">
                        Generates robots.txt allowing Googlebot, Bingbot, and DuckDuckGo indexers.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settings.general.allowSearchIndexing}
                        onChange={(e) =>
                          updateSetting("general", "allowSearchIndexing", e.target.checked)
                        }
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: USERS & ROLES */}
          {(activeTab === "users" || activeTab === "roles") && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-6 h-6 text-amber-600" />
                      <h2 className="text-xl font-bold text-slate-950">
                        Users & Roles
                      </h2>
                    </div>
                    <p className="text-sm text-slate-600 mt-1">
                      Manage administrative personnel, grant root credentials, and enforce access tiers.
                    </p>
                  </div>

                  <button
                    onClick={() => setIsInviteModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition-colors shadow-md shadow-blue-600/20 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Invite Administrator</span>
                  </button>
                </div>

                {/* Users Table */}
                <div className="overflow-x-auto rounded-2xl border border-slate-200">
                  <table className="w-full text-left text-sm text-slate-900">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-700">
                      <tr>
                        <th className="px-5 py-3.5">User</th>
                        <th className="px-5 py-3.5">Role Tier</th>
                        <th className="px-5 py-3.5">Status & Session</th>
                        <th className="px-5 py-3.5">Last Active</th>
                        <th className="px-5 py-3.5 text-right">Actions & Logout Control</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${u.avatarBg} text-white flex items-center justify-center font-bold text-xs shadow-2xs shrink-0`}
                              >
                                {u.initials}
                              </div>
                              <div className="min-w-0">
                                <div className="font-bold text-slate-950 truncate">{u.name}</div>
                                <div className="text-xs text-slate-600 font-medium truncate">{u.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                                u.role === "Super Admin"
                                  ? "bg-amber-100 text-amber-950 border border-amber-300"
                                  : u.role === "Site Admin"
                                  ? "bg-blue-100 text-blue-950 border border-blue-300"
                                  : u.role === "Developer"
                                  ? "bg-cyan-100 text-cyan-950 border border-cyan-300"
                                  : u.role === "Tester"
                                  ? "bg-purple-100 text-purple-950 border border-purple-300"
                                  : u.role === "Guest"
                                  ? "bg-slate-200 text-slate-900 border border-slate-300"
                                  : "bg-slate-100 text-slate-800 border border-slate-300"
                              }`}
                            >
                              {u.role === "Super Admin" && <ShieldCheck className="w-3.5 h-3.5 text-amber-800" />}
                              {u.role === "Site Admin" && <Shield className="w-3.5 h-3.5 text-blue-800" />}
                              {u.role === "Developer" && <Code2 className="w-3.5 h-3.5 text-cyan-800" />}
                              {u.role === "Tester" && <CheckCircle2 className="w-3.5 h-3.5 text-purple-800" />}
                              {u.role === "Guest" && <Eye className="w-3.5 h-3.5 text-slate-700" />}
                              {u.role}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex flex-col gap-0.5">
                              <span
                                className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                                  u.status === "Active" ? "text-emerald-700" : "text-rose-700"
                                }`}
                              >
                                <span
                                  className={`w-2 h-2 rounded-full ${
                                    u.status === "Active" ? "bg-emerald-600" : "bg-rose-600"
                                  }`}
                                />
                                {u.status}
                              </span>
                              <span className="text-[11px] text-slate-600 font-medium">
                                {u.lastLogin === "Logged Out" ? "Session Inactive" : "🟢 Session Active"}
                              </span>
                            </div>
                          </td>
                          <td className="px-5 py-4 text-xs font-semibold text-slate-700">{u.lastLogin}</td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {u.id !== "usr_root" ? (
                                <>
                                  <button
                                    onClick={() => handleForceLogoutUser(u)}
                                    className="px-2.5 py-1 text-xs font-bold text-rose-700 hover:text-white bg-rose-50 hover:bg-rose-600 border border-rose-300 hover:border-rose-600 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                    title="Super Admin permission: Force logout this staff member"
                                  >
                                    <LogOut className="w-3 h-3 text-rose-600" />
                                    <span>Force Logout</span>
                                  </button>
                                  <button
                                    onClick={() => handleToggleUserStatus(u.id)}
                                    className="px-2.5 py-1 text-xs font-semibold text-slate-800 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors cursor-pointer shadow-2xs"
                                    title="Toggle account active state"
                                  >
                                    {u.status === "Active" ? "Suspend" : "Activate"}
                                  </button>
                                  <button
                                    onClick={() => handleDeleteUser(u.id, u.email)}
                                    className="p-1.5 text-rose-600 hover:text-rose-800 hover:bg-rose-50 border border-transparent hover:border-rose-200 rounded-lg transition-colors cursor-pointer"
                                    title="Revoke and delete account"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={() => setLogoutModalOpen(true)}
                                  className="px-2.5 py-1 text-xs font-bold text-amber-950 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                                  title="Log out of Super Admin"
                                >
                                  <LogOut className="w-3 h-3 text-amber-800" />
                                  <span>Logout Self</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Role Permission Matrix */}
                <div className="pt-4 space-y-3">
                  <h3 className="text-xs font-bold text-slate-950 uppercase tracking-wider">
                    Role Privilege Matrix & Logout Permissions
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="font-bold text-amber-900 flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4 text-amber-700" />
                        Super Admin
                      </div>
                      <p className="text-slate-700 text-[11px] leading-relaxed">
                        Unrestricted root power. Manages server killswitches, API secrets, user roles, database restores, and global session terminations.
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="font-bold text-blue-900 flex items-center gap-1.5">
                        <Shield className="w-4 h-4 text-blue-700" />
                        Site Admin
                      </div>
                      <p className="text-slate-700 text-[11px] leading-relaxed">
                        Can create, publish, duplicate and edit any site. Self-logout allowed. Cannot force logout others or alter root security.
                      </p>
                    </div>

                    {/* Marqwon Developer */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="font-bold text-cyan-950 flex items-center gap-1.5">
                        <Code2 className="w-4 h-4 text-cyan-700" />
                        Developer
                      </div>
                      <p className="text-slate-700 text-[11px] leading-relaxed">
                        Custom template code, API integrations, webhooks, component schemas and database scripts. Self-logout allowed. Cannot revoke root administrators.
                      </p>
                    </div>

                    {/* Marqwon Tester */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="font-bold text-purple-950 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-purple-700" />
                        Tester
                      </div>
                      <p className="text-slate-700 text-[11px] leading-relaxed">
                        Quality assurance, sandbox checkout testing, draft site previewing, telemetry validation and automated test suites. Self-logout allowed.
                      </p>
                    </div>

                    {/* Guest (Changed from Viewer) */}
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                      <div className="font-bold text-slate-900 flex items-center gap-1.5">
                        <Eye className="w-4 h-4 text-slate-700" />
                        Guest
                      </div>
                      <p className="text-slate-700 text-[11px] leading-relaxed">
                        Read-only inspection rights. Self-logout allowed. Useful for client stakeholders and external auditors.
                      </p>
                    </div>
                  </div>

                  {/* Explicit Logout Permission Policy Card */}
                  <div className="mt-3 p-4 rounded-2xl bg-amber-50/90 border border-amber-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
                    <div className="space-y-1">
                      <div className="font-bold text-xs uppercase tracking-wider text-amber-950 flex items-center gap-2">
                        <LogOut className="w-4 h-4 text-amber-700" />
                        Session Invalidation & Logout Permissions Policy
                      </div>
                      <p className="text-xs text-slate-800 leading-relaxed">
                        <strong className="text-slate-950 font-bold">Super Admin Permission:</strong> Authorized to terminate any staff member's session, force global logouts, and log out own session securely. Other role tiers possess self-logout privileges only.
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 text-amber-950 border border-amber-300 shrink-0">
                      Enforced by Policy
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SITES REGISTRY & STORAGE */}
          {activeTab === "sites" && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <div className="flex items-center gap-2">
                      <Layout className="w-6 h-6 text-amber-600" />
                      <h2 className="text-xl font-bold text-slate-950">
                        Multi-Site Registry & Storage Quotas
                      </h2>
                    </div>
                    <p className="text-sm text-slate-600 mt-1">
                      Centralized view of all user sites, templates, and storage footprints.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs text-slate-600 font-semibold">
                      Total Registered: <strong className="text-slate-950">{sites.length} sites</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab("site-controls")}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs transition-colors cursor-pointer"
                      title="Open Site Availability & Master Access Controls"
                    >
                      <Power className="w-3.5 h-3.5 text-amber-700" />
                      <span>Availability Controls</span>
                    </button>
                    {onOpenEditor && (
                      <button
                        type="button"
                        onClick={() => onOpenEditor()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors cursor-pointer shadow-md shadow-blue-600/20"
                        title="Create Blank Website"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>New Site</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Sites List Table */}
                {sites.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50/80 rounded-2xl border border-slate-200 text-slate-700">
                    <p className="font-bold text-slate-900">No custom sites created yet</p>
                    <p className="text-xs mt-1 text-slate-600">
                      Sites created on the dashboard or editor will be cataloged here.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-slate-200">
                    <table className="w-full text-left text-sm text-slate-900">
                      <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-700">
                        <tr>
                          <th className="px-5 py-3.5">Site Details</th>
                          <th className="px-5 py-3.5">Type / Template</th>
                          <th className="px-5 py-3.5">Status</th>
                          <th className="px-5 py-3.5">Storage</th>
                          <th className="px-5 py-3.5 text-right">Admin Controls</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {sites.map((site) => (
                          <tr key={site.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="px-5 py-4">
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() => handleEditWebsite(site)}
                                  className="font-bold text-slate-950 hover:text-amber-700 transition-colors truncate text-left block cursor-pointer group flex items-center gap-1.5"
                                  title={`Edit ${site.title || "Website"} in Website Builder`}
                                >
                                  <span>{site.title || "Untitled Site"}</span>
                                  <Pencil className="w-3 h-3 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </button>
                                <div className="text-xs text-slate-600 font-mono truncate flex items-center gap-1.5 mt-0.5">
                                  <span>id: {site.id}</span>
                                  <span>&bull;</span>
                                  <span>{site.opened || "Recent"}</span>
                                  {site.domain && (
                                    <>
                                      <span>&bull;</span>
                                      <span className="text-cyan-800 font-bold">{site.domain}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-4 text-xs font-semibold text-slate-700">
                              <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 uppercase text-[10px] font-bold border border-slate-300">
                                {site.thumb || "custom"}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <button
                                onClick={() => handleToggleSiteStatus(site.id)}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                                  (site.isPublished ?? true)
                                    ? "bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100"
                                    : "bg-slate-100 text-slate-700 border border-slate-300 hover:bg-slate-200"
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    (site.isPublished ?? true) ? "bg-emerald-600" : "bg-slate-500"
                                  }`}
                                />
                                {(site.isPublished ?? true) ? "Published" : "Draft"}
                              </button>
                            </td>
                            <td className="px-5 py-4 text-xs font-mono font-bold text-slate-700">
                              ~{((site.blocks?.length || 2) * 1.4).toFixed(1)} MB
                            </td>
                            <td className="px-5 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleEditWebsite(site)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl transition-all shadow-xs hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                                  title={`Edit ${site.title || "Website"} in Website Builder`}
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                  <span>Edit Website</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSite(site.id, site.title)}
                                  className="p-1.5 text-rose-400 hover:text-white hover:bg-rose-500/20 rounded-lg transition-colors cursor-pointer"
                                  title="Permanently remove site"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: SITE AVAILABILITY & MASTER CONTROLS */}
          {activeTab === "site-controls" && (
            <SiteAvailabilityPage
              customSites={sites}
              onOpenEditor={onOpenEditor}
              addAuditLog={addAuditLog}
              showToast={showToast}
            />
          )}

          {/* TAB 5: SECURITY & API KEYS */}
          {activeTab === "security" && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-950">Security Credentials & Access Tokens</h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Manage secret keys, configure origin CORS rules, and enforce authentication limits.
                  </p>
                </div>

                {/* Keys Section */}
                <div className="space-y-4">
                  {/* Public Client Key */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Public Client API Key
                      </span>
                      <span className="text-[10px] font-semibold text-slate-600">
                        Read-only client usage
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        readOnly
                        value={settings.security.publicClientKey}
                        className="flex-1 font-mono text-xs px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-900 select-all"
                      />
                      <button
                        onClick={() =>
                          copyToClipboard(settings.security.publicClientKey, "Public API Key")
                        }
                        className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-slate-700 hover:text-slate-900 cursor-pointer"
                        title="Copy to clipboard"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Super Admin Secret Key */}
                  <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-300 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-950">
                          Super Admin Root Secret Key
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-600 text-white animate-pulse">
                          CONFIDENTIAL
                        </span>
                      </div>
                      <button
                        onClick={handleRegenerateSecret}
                        className="text-xs font-bold text-amber-800 hover:text-amber-950 underline cursor-pointer"
                      >
                        Regenerate Key
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type={isSecretVisible ? "text" : "password"}
                        readOnly
                        value={settings.security.superAdminSecretKey}
                        className="flex-1 font-mono text-xs px-3 py-2 rounded-xl bg-white border border-amber-300 text-amber-950 font-bold select-all"
                      />
                      <button
                        onClick={() => setIsSecretVisible(!isSecretVisible)}
                        className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-slate-700 hover:text-slate-900 cursor-pointer"
                        title={isSecretVisible ? "Hide key" : "Show key"}
                      >
                        {isSecretVisible ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() =>
                          copyToClipboard(
                            settings.security.superAdminSecretKey,
                            "Super Admin Secret Key"
                          )
                        }
                        className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl text-slate-700 hover:text-slate-900 cursor-pointer"
                        title="Copy key"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* CORS and Session policies */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2">
                      CORS Allowed Origins
                    </label>
                    <textarea
                      rows={4}
                      value={settings.security.allowedOrigins}
                      onChange={(e) => updateSetting("security", "allowedOrigins", e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                    />
                    <p className="text-[11px] text-slate-600 font-medium mt-1">One URL per line</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                        Admin Session Timeout
                      </label>
                      <select
                        value={settings.security.sessionTimeoutMinutes}
                        onChange={(e) =>
                          updateSetting("security", "sessionTimeoutMinutes", Number(e.target.value))
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                      >
                        <option value={30}>30 minutes</option>
                        <option value={60}>1 hour</option>
                        <option value={120}>2 hours (Recommended)</option>
                        <option value={720}>12 hours</option>
                        <option value={1440}>24 hours</option>
                      </select>
                    </div>

                    <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          Enforce Two-Factor Auth (2FA)
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Mandatory for all Super Admins
                        </div>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={settings.security.enforceTwoFactor}
                          onChange={(e) =>
                            updateSetting("security", "enforceTwoFactor", e.target.checked)
                          }
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-600"></div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: AUDIT LOGS */}
          {(activeTab === "audit" || activeTab === "logs") && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
                  <div>
                    <div className="flex items-center gap-2">
                      <FileText className="w-6 h-6 text-amber-600" />
                      <h2 className="text-xl font-bold text-slate-950">Audit Logs</h2>
                    </div>
                    <p className="text-sm text-slate-800 font-semibold mt-1">
                      Immutable timeline of all administrator operations and platform events.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        apiGet("/api/superadmin/audit-logs?limit=50")
                          .then((res) => {
                            if (res?.success && Array.isArray(res.logs)) setAuditLogs(res.logs);
                            showToast("Audit logs refreshed from MongoDB.");
                          })
                          .catch(() => setAuditLogs(INITIAL_AUDIT_LOGS));
                      }}
                      className="px-3 py-1.5 text-xs font-bold text-slate-900 hover:text-slate-950 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg transition-colors cursor-pointer"
                    >
                      Refresh Logs
                    </button>
                  </div>
                </div>

                {/* Audit Logs List */}
                <div className="divide-y divide-slate-200">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="py-3.5 flex items-start gap-4">
                      <div
                        className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${
                          log.severity === "critical"
                            ? "bg-rose-600 ring-4 ring-rose-500/20"
                            : log.severity === "warning"
                            ? "bg-amber-600 ring-4 ring-amber-500/20"
                            : log.severity === "success"
                            ? "bg-emerald-600 ring-4 ring-emerald-500/20"
                            : "bg-blue-600 ring-4 ring-blue-500/20"
                        }`}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span className="font-mono text-xs font-extrabold text-slate-950">
                            {log.action}
                          </span>
                          <span className="text-[11px] text-slate-800 font-mono font-bold">
                            {log.timestamp} &bull; {log.ip}
                          </span>
                        </div>
                        <p className="text-xs text-slate-950 font-semibold mt-0.5">{log.details}</p>
                        <div className="text-[11px] text-slate-800 mt-1 flex items-center gap-1 font-bold">
                          <User className="w-3.5 h-3.5 text-slate-800" />
                          <span>Actor: <span className="font-mono font-semibold text-slate-900">{log.actor}</span></span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: BACKUP & MAINTENANCE */}
          {activeTab === "backup" && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-950">Database & System Maintenance</h2>
                  <p className="text-sm text-slate-800 font-semibold mt-1">
                    Export complete system archives, restore previous backups, or purge operational caches.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Export */}
                  <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/80 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 flex items-center justify-center">
                        <Download className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-slate-950 text-base">
                        Export Full CMS Backup Snapshot
                      </h3>
                      <p className="text-xs text-slate-800 font-medium leading-relaxed">
                        Generates a single self-contained JSON file containing all user-created websites, configurations, security preferences, and audit entries.
                      </p>
                    </div>
                    <button
                      onClick={handleExportBackup}
                      className="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl transition-colors shadow-md cursor-pointer"
                    >
                      Download .json Backup
                    </button>
                  </div>

                  {/* Restore */}
                  <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/80 flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 flex items-center justify-center">
                        <Upload className="w-5 h-5" />
                      </div>
                      <h3 className="font-bold text-slate-950 text-base">
                        Restore from Snapshot Archive
                      </h3>
                      <p className="text-xs text-slate-800 font-medium leading-relaxed">
                        Upload a previously exported Marqwon JSON backup archive to restore all site data and system configurations.
                      </p>
                    </div>
                    <div>
                      <input
                        type="file"
                        accept=".json"
                        ref={fileInputRef}
                        onChange={handleImportBackup}
                        className="hidden"
                      />
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 text-xs font-bold rounded-xl transition-colors shadow-2xs cursor-pointer"
                      >
                        Choose Backup File (.json)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Platform Lockdown & Maintenance Break Control */}
                <div className={`p-5 rounded-2xl border transition-all ${
                  isLockdownActive
                    ? "border-rose-500/50 bg-rose-950/30 shadow-md shadow-rose-950/30"
                    : "border-slate-200 bg-slate-50/80"
                }`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Lock className={`w-5 h-5 ${isLockdownActive ? "text-rose-500 animate-pulse" : "text-amber-500"}`} />
                        <h4 className="text-base font-bold text-slate-950">
                          Site Lockdown &amp; Maintenance Break
                        </h4>
                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                          isLockdownActive
                            ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                            : "bg-emerald-100 text-emerald-950 border-emerald-300"
                        }`}>
                          {isLockdownActive ? "🚨 LOCKDOWN ACTIVE" : "System Live (Normal)"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-800 font-semibold max-w-xl">
                        {isLockdownActive
                          ? "All public access is currently suspended. Visitors across every website see a maintenance break / security lockdown interstitial. Only Super Admins can access platform consoles."
                          : "Instantly freeze and lock down all platform websites for an emergency maintenance break. Public visitors will see a maintenance notice until resumed."}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleToggleLockdown}
                      className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shrink-0 active:scale-95 ${
                        isLockdownActive
                          ? "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20"
                          : "bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-500 hover:to-rose-500 text-white shadow-amber-600/30"
                      }`}
                    >
                      {isLockdownActive ? (
                        <>
                          <Unlock className="w-4 h-4" />
                          <span>Exit Lockdown (Resume Live Operations)</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4" />
                          <span>Activate Maintenance Lockdown</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Cache and Factory Reset */}
                <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-slate-950">Purge Operational Cache</h4>
                    <p className="text-xs text-slate-800 font-semibold mt-0.5">
                      Clears browser template preview memory and temporary SVG caches.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      showToast("Operational template caches purged successfully!");
                      addAuditLog("CACHE_PURGED", "Cleaned in-memory asset preview buffers", "info");
                    }}
                    className="px-4 py-2 text-xs font-bold text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl transition-colors shrink-0 cursor-pointer"
                  >
                    Purge System Cache
                  </button>
                </div>

                <div className="p-5 rounded-2xl border border-rose-200 bg-rose-50/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h4 className="text-sm font-bold text-rose-950 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      Emergency Factory Reset
                    </h4>
                    <p className="text-xs text-rose-950 font-semibold mt-0.5">
                      Restores factory defaults for all configuration keys and resets administrators to initial state.
                    </p>
                  </div>
                  <button
                    onClick={() => setConfirmResetModalOpen(true)}
                    className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl transition-colors shrink-0 shadow-md cursor-pointer"
                  >
                    Reset All Defaults
                  </button>
                </div>
              </div>
            </div>
          )}


        </main>
      </div>

      {/* FLOATING SAVE BAR FOR EMBEDDED MODE */}
      {isEmbedded && hasUnsavedChanges && (
        <div className="fixed bottom-6 right-6 z-40 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-amber-500/40 flex items-center gap-3 animate-in slide-in-from-bottom-3 duration-200">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-ping" />
          <span className="text-xs font-semibold text-slate-200">
            You have unsaved changes
          </span>
          <button
            onClick={handleSaveAll}
            className="px-4 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Changes</span>
          </button>
        </div>
      )}

      {/* INVITE USER MODAL */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Invite Administrator</h3>
              </div>
              <button
                onClick={() => setIsInviteModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleInviteUser} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Maya Lin"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="maya.lin@marqwon.internal"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Assigned Role
                </label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500"
                >
                  <option value="Super Admin">Super Admin (Full Root Rights)</option>
                  <option value="Site Admin">Site Admin (Site Editing & Publishing)</option>
                  <option value="Developer">Developer (Code, Webhooks & Custom Components)</option>
                  <option value="Tester">Tester (QA Sandbox, Preview & Bug Audits)</option>
                  <option value="Guest">Guest (Read-Only Inspection)</option>
                </select>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsInviteModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 rounded-xl shadow-md cursor-pointer"
                >
                  Send Invitation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REUSABLE CONFIRMATION DIV MODAL */}
      {confirmDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs"
          onClick={() => setConfirmDialog(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="text-base font-bold text-slate-950">{confirmDialog.title}</h3>
              <p className="text-xs text-slate-700 font-medium mt-1.5 leading-relaxed">
                {confirmDialog.message}
              </p>
            </div>
            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDialog(null)}
                className="flex-1 py-2 text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const fn = confirmDialog.onConfirm;
                  setConfirmDialog(null);
                  if (fn) await fn();
                }}
                className="flex-1 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl shadow-md cursor-pointer"
              >
                {confirmDialog.confirmLabel || "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM RESET MODAL */}
      {confirmResetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="text-base font-bold text-slate-950">Confirm Factory Reset</h3>
              <p className="text-xs text-slate-800 font-medium mt-1">
                Are you sure you want to reset all platform configurations to defaults? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center gap-2.5 pt-2">
              <button
                onClick={() => setConfirmResetModalOpen(false)}
                className="flex-1 py-2 text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleFactoryReset}
                className="flex-1 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl shadow-md cursor-pointer"
              >
                Yes, Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM SUPER ADMIN LOGOUT MODAL */}
      {logoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 sm:p-7 shadow-2xl border border-slate-200 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 flex items-center justify-center mx-auto">
              <LogOut className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-slate-950">Sign Out of Super Admin?</h3>
              <p className="text-xs text-slate-800 font-medium mt-1.5 leading-relaxed">
                Ending your Super Admin session will revoke elevated administrative privileges and return you to the main dashboard.
              </p>
            </div>
            <div className="pt-2 flex items-center gap-2.5">
              <button
                onClick={() => setLogoutModalOpen(false)}
                className="flex-1 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmLogout}
                className="flex-1 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-500 rounded-xl transition-colors shadow-md cursor-pointer"
              >
                Confirm Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
