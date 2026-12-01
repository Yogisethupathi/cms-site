// Bottom Menu Component - Build verified & validated for Account Page integration
"use client";

import React, { useMemo, useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import useMeasure from "react-use-measure";
import {
  Home,
  Bookmark,
  Heart,
  User,
  MoreHorizontal,
  Crown,
  CreditCard,
  Info,
  Mail,
  FileText,
  ShieldCheck,
  RotateCcw,
  Settings,
  ChevronRight,
  LogOut,
  Plus,
  Palette,
  Layers,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  X,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface BottomMenuProps {
  onNewBlankSite?: () => void;
  onOpenCanva?: () => void;
  onNavigateHome?: () => void;
  onNavigateAccount?: () => void;
  onNavigateFavorites?: () => void;
  onNavigateSaved?: () => void;
  activeNav?: string;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  onCategorySelect?: (catId: string) => void;
  savedTemplateIds?: string[];
  likedTemplateIds?: string[];
  templates?: any[];
  onOpenTemplate?: (tpl: any) => void;
  currentUser?: any;
  onOpenAuth?: (tab: string) => void;
  onLogout?: () => void;
  onUpgrade?: () => void;
  onContact?: () => void;
}

// Navigation items matching reference: Home, Saved, Favorites, Profile, More Options
const MAIN_NAV = [
  { icon: Home, name: "home", label: "Home" },
  { icon: Bookmark, name: "saved", label: "Saved" },
  { icon: Heart, name: "like", label: "Favorites" },
  { icon: User, name: "profile", label: "Account", isAvatar: true },
  { icon: MoreHorizontal, name: "more", label: "More Options" },
];

const DEFAULT_HOME_ITEMS = [
  { icon: Plus, text: "Create Blank Site", action: "blank" },
  { icon: Palette, text: "Flyer & Banner Studio", action: "canva" },
  { icon: Layers, text: "Browse All Templates", action: "templates" },
];

// More Options Menu Items matching reference screenshot
const MORE_OPTIONS_ITEMS = [
  { key: "subscription", icon: CreditCard, label: "My Subscription" },
  { key: "about", icon: Info, label: "About" },
  { key: "contact", icon: Mail, label: "Contact" },
  { key: "terms", icon: FileText, label: "Terms" },
  { key: "privacy", icon: ShieldCheck, label: "Privacy Policy" },
  { key: "payment", icon: CreditCard, label: "Payment Policy" },
  { key: "refund", icon: RotateCcw, label: "Refund Policy" },
  { key: "settings", icon: Settings, label: "Settings" },
];

export const BottomMenu: React.FC<BottomMenuProps> = ({
  onNewBlankSite,
  onOpenCanva,
  onNavigateHome,
  onNavigateAccount,
  onNavigateFavorites,
  onNavigateSaved,
  activeNav = "home",
  searchQuery = "",
  onSearchChange,
  onCategorySelect,
  savedTemplateIds = [],
  likedTemplateIds = [],
  templates = [],
  onOpenTemplate,
  currentUser,
  onOpenAuth,
  onLogout,
  onUpgrade,
  onContact,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [elementRef] = useMeasure();
  const [hiddenRef, hiddenBounds] = useMeasure();
  const [view, setView] = useState<
    | "default"
    | "home"
    | "saved"
    | "profile"
    | "like"
    | "more"
    | "info_about"
    | "info_terms"
    | "info_privacy"
    | "info_payment"
    | "info_refund"
  >("default");

  // Informational modal state for policy/about popups
  const [activeInfoModal, setActiveInfoModal] = useState<string | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setView("default");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const sharedHover =
    "group transition-all duration-75 px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 w-full text-left rounded-xl hover:bg-slate-100/90 cursor-pointer flex items-center";

  // Filter actual template objects matching saved/liked IDs
  const savedTemplates = useMemo(() => {
    if (!templates || templates.length === 0) return [];
    return templates.filter((t) => (savedTemplateIds || []).includes(t.id));
  }, [templates, savedTemplateIds]);

  const likedTemplates = useMemo(() => {
    if (!templates || templates.length === 0) return [];
    return templates.filter((t) => (likedTemplateIds || []).includes(t.id));
  }, [templates, likedTemplateIds]);

  const handleMoreOptionClick = (key: string) => {
    if (key === "subscription") {
      if (onUpgrade) onUpgrade();
      setView("default");
    } else if (key === "contact") {
      if (onContact) {
        onContact();
      } else if (typeof window !== "undefined") {
        window.location.hash = "#contact";
      }
      setView("default");
    } else if (key === "settings") {
      if (onNavigateAccount) onNavigateAccount();
      setView("default");
    } else if (
      key === "about" ||
      key === "terms" ||
      key === "privacy" ||
      key === "payment" ||
      key === "refund"
    ) {
      setView(`info_${key}` as any);
    } else {
      setActiveInfoModal(key);
      setView("default");
    }
  };

  const content = useMemo(() => {
    switch (view) {
      case "default":
        return null;

      case "home":
        return (
          <div className="space-y-1 min-w-[240px] p-2">
            <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 mb-1 flex items-center justify-between">
              <span>Quick Create</span>
              <Sparkles className="w-3 h-3 text-amber-500" />
            </div>
            {DEFAULT_HOME_ITEMS.map(({ icon: Icon, text, action }) => (
              <button
                key={text}
                type="button"
                onClick={() => {
                  if (action === "blank" && onNewBlankSite) onNewBlankSite();
                  if (action === "canva" && onOpenCanva) onOpenCanva();
                  if (action === "templates" && onCategorySelect) onCategorySelect("all");
                  setView("default");
                }}
                className={`${sharedHover} justify-between`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-900 flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span>{text}</span>
                </div>
                <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-slate-700 transition-transform group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>
        );

      case "saved":
        return (
          <div className="space-y-1 min-w-[260px] max-w-[310px] p-2">
            <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 mb-1 flex items-center justify-between">
              <span>Saved Bookmarks</span>
              <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-bold">
                {savedTemplates.length} Saved
              </span>
            </div>
            {savedTemplates.length === 0 ? (
              <div className="px-3 py-4 text-center">
                <Bookmark className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
                <p className="text-xs font-semibold text-slate-700">No saved templates yet</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Click the bookmark icon on any card to save it here.</p>
              </div>
            ) : (
              <div className="max-h-[220px] overflow-y-auto space-y-0.5 pr-1">
                {savedTemplates.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      if (onOpenTemplate) onOpenTemplate(t);
                      setView("default");
                    }}
                    className={`${sharedHover} justify-between`}
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <Bookmark className="w-3.5 h-3.5 text-blue-600 fill-blue-600 shrink-0" />
                      <span className="truncate">{t.title}</span>
                    </div>
                    <span className="text-[9px] uppercase px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 shrink-0">
                      {t.tag}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        );

      case "like":
        return (
          <div className="space-y-1 min-w-[260px] max-w-[310px] p-2">
            <div className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 mb-1 flex items-center justify-between">
              <span>Favorite Templates</span>
              <span className="text-[10px] bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full font-bold">
                {likedTemplates.length} Liked
              </span>
            </div>
            {likedTemplates.length === 0 ? (
              <div className="px-3 py-4 text-center">
                <Heart className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
                <p className="text-xs font-semibold text-slate-700">No favorites yet</p>
                <p className="text-[10px] text-slate-400 mt-0.5">Click the heart icon on any template card to add it.</p>
              </div>
            ) : (
              <div className="max-h-[220px] overflow-y-auto space-y-0.5 pr-1">
                {likedTemplates.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      if (onOpenTemplate) onOpenTemplate(t);
                      setView("default");
                    }}
                    className={`${sharedHover} justify-between`}
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 shrink-0" />
                      <span className="truncate">{t.title}</span>
                    </div>
                    <span className="text-[9px] uppercase px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-600 shrink-0">
                      {t.tag}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        );

      case "profile":
        return (
          <div className="space-y-1 min-w-[240px] p-2">
            <div className="px-3 py-1.5 border-b border-slate-100 mb-1 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm">
                {(currentUser?.name || "Y")[0].toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-900 truncate">
                  {currentUser?.name || "Yogi Yogi"}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {currentUser?.email || "yogi3437k@gmail.com"}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (onNavigateAccount) onNavigateAccount();
                setView("default");
              }}
              className={`${sharedHover} gap-2.5 font-bold text-slate-900 bg-slate-100/90 hover:bg-slate-200 mb-1 border border-slate-200`}
            >
              <User className="w-3.5 h-3.5 text-slate-900" />
              <span>View Full Account</span>
            </button>

            {currentUser && currentUser.role !== "Guest" ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setView("default");
                    const el = document.getElementById("recent-sites-section");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`${sharedHover} gap-2.5`}
                >
                  <Layers className="w-3.5 h-3.5 text-slate-500" />
                  <span>My Active Projects</span>
                </button>
                <div className="border-t border-slate-100 my-1" />
                <button
                  type="button"
                  onClick={() => {
                    if (onLogout) onLogout();
                    setView("default");
                  }}
                  className="px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 w-full text-left rounded-xl transition-colors flex items-center gap-2.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <div className="space-y-1 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenAuth) onOpenAuth("signin");
                    setView("default");
                  }}
                  className="w-full py-1.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenAuth) onOpenAuth("signup");
                    setView("default");
                  }}
                  className="w-full py-1.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-colors flex items-center justify-center cursor-pointer"
                >
                  <span>Create Account</span>
                </button>
              </div>
            )}
          </div>
        );

      case "more":
        return (
          <div className="w-[300px] sm:w-[320px] p-2 space-y-2">
            {/* Top Go Premium Card */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-2.5 flex items-center justify-between gap-2 shadow-xs">
              <div className="space-y-0.5 min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                  <Crown className="w-4 h-4 text-amber-500 shrink-0" />
                  <span>Go Premium</span>
                </div>
                <p className="text-[10.5px] text-slate-500 font-medium leading-tight">
                  Unlock all curated prompts & previews
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (onUpgrade) onUpgrade();
                  setView("default");
                }}
                className="px-3.5 py-1.5 rounded-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition-transform active:scale-95 shrink-0 cursor-pointer"
              >
                Upgrade
              </button>
            </div>

            {/* Options List with Icons & Right Arrows */}
            <div className="space-y-0.5 pt-0.5">
              {MORE_OPTIONS_ITEMS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => handleMoreOptionClick(item.key)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl hover:bg-slate-100/80 text-slate-700 hover:text-slate-950 text-xs font-medium transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5">
                    <item.icon className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 transition-colors" />
                    <span>{item.label}</span>
                  </div>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-slate-600 transition-transform group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>

            {/* Bottom User Card & Logout Button */}
            <div className="rounded-2xl bg-slate-50/90 border border-slate-100 p-2 flex items-center justify-between gap-2 mt-1">
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-slate-900 truncate">
                  {currentUser?.name || "Yogi Yogi"}
                </div>
                <div className="text-[10px] text-slate-400 truncate font-mono">
                  {currentUser?.email || "yogi3437k@gmail.com"}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (onLogout) onLogout();
                  setView("default");
                }}
                className="px-3 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-500 hover:text-rose-600 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
              >
                <LogOut className="w-3 h-3" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        );

      case "info_about":
      case "info_terms":
      case "info_privacy":
      case "info_payment":
      case "info_refund": {
        const infoKey = view.replace("info_", "");
        const titleMap: Record<string, string> = {
          about: "About Marqwon CMS",
          terms: "Terms of Service",
          privacy: "Privacy Policy",
          payment: "Payment Policy",
          refund: "Refund Policy",
        };
        const textMap: Record<string, string> = {
          about:
            "Marqwon CMS provides enterprise-grade visual website authoring, automated subdomain deployment, and multi-tenant store portals with seamless real-time preview.",
          terms:
            "By using Marqwon CMS, you agree to our standard terms of service regarding content ownership, automated publishing, and subdomain allocations.",
          privacy:
            "Your project files, credentials, and published domains are encrypted and isolated under strict role-based access policies.",
          payment:
            "Subscriptions and template licenses are billed securely through encrypted gateways. Upgrades take effect immediately across all active workspaces.",
          refund:
            "We offer a 14-day satisfaction guarantee for all premium template licenses and subscription tiers.",
        };
        const iconMap: Record<string, any> = {
          about: Info,
          terms: FileText,
          privacy: ShieldCheck,
          payment: CreditCard,
          refund: RotateCcw,
        };
        const CurrentIcon = iconMap[infoKey] || Info;

        return (
          <div className="w-[320px] sm:w-[360px] p-4 text-slate-900 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <button
                type="button"
                onClick={() => setView("more")}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors cursor-pointer group"
              >
                <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                <span>More Options</span>
              </button>
              <button
                type="button"
                onClick={() => setView("default")}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold shrink-0">
                <CurrentIcon className="w-4 h-4" />
              </div>
              <h3 className="text-base font-extrabold font-heading text-slate-900 capitalize">
                {titleMap[infoKey] || "Information"}
              </h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed font-body">
              {textMap[infoKey]}
            </p>

            <div className="pt-2 flex items-center justify-between border-t border-slate-100">
              <button
                type="button"
                onClick={() => setView("more")}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                &larr; Back to menu
              </button>
              <button
                type="button"
                onClick={() => setView("default")}
                className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-sm shadow-blue-500/20"
              >
                Done
              </button>
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  }, [
    view,
    savedTemplates,
    likedTemplates,
    currentUser,
    onNewBlankSite,
    onOpenCanva,
    onCategorySelect,
    onOpenTemplate,
    onOpenAuth,
    onLogout,
    onUpgrade,
    onContact,
  ]);

  return (
    <>
      <div
        ref={containerRef}
        className={cn("relative flex flex-col items-center select-none")}
      >
        {/* Hidden for measurement */}
        <div
          ref={hiddenRef}
          className="absolute left-[-9999px] top-[-9999px] invisible pointer-events-none"
        >
          <div className="rounded-3xl bg-white/95 border border-slate-200/90 py-1 shadow-2xl">
            {content}
          </div>
        </div>

        {/* Animated submenu */}
        <AnimatePresence mode="wait">
          {view !== "default" && (
            <motion.div
              key="submenu"
              initial={{
                opacity: 0,
                scaleY: 0.9,
                scaleX: 0.95,
                height: 0,
                width: 0,
                originY: 1,
                originX: 0.5,
              }}
              animate={{
                opacity: 1,
                scaleY: 1,
                scaleX: 1,
                height: hiddenBounds.height || "auto",
                width: hiddenBounds.width || "auto",
                originY: 1,
                originX: 0.5,
              }}
              exit={{
                opacity: 0,
                scaleY: 0.9,
                scaleX: 0.95,
                height: 0,
                width: 0,
                originY: 1,
                originX: 0.5,
              }}
              transition={{
                duration: 0.25,
                ease: [0.45, 0, 0.25, 1],
              }}
              style={{
                transformOrigin: "bottom center",
              }}
              className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 z-30 overflow-hidden"
            >
              <div
                ref={elementRef}
                className="rounded-3xl bg-white/95 backdrop-blur-xl border border-slate-200/90 shadow-2xl"
              >
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.div
                    key={view}
                    initial={{
                      opacity: 0,
                      scale: 0.96,
                      filter: "blur(8px)",
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      filter: "blur(0px)",
                    }}
                    exit={{
                      opacity: 0,
                      scale: 0.95,
                      filter: "blur(10px)",
                    }}
                    transition={{
                      duration: 0.2,
                      ease: [0.42, 0, 0.58, 1],
                    }}
                    className="py-1"
                  >
                    {content}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bottom Menu Dock Toolbar matching reference */}
        <div className="flex items-center gap-1 bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-[24px] p-1.5 shadow-2xl z-10 ring-1 ring-slate-900/5">
          {MAIN_NAV.map(({ icon: Icon, name, label, isAvatar }) => {
            const isSelected =
              view === name ||
              (view === "default" &&
                (activeNav === name ||
                  (name === "profile" && (activeNav === "profile" || activeNav === "account")) ||
                  (name === "like" && (activeNav === "like" || activeNav === "favorites")) ||
                  (name === "saved" && (activeNav === "saved" || activeNav === "saved-prompts")) ||
                  (name === "home" && (activeNav === "home" || activeNav === "templates"))));
            const isActive = isSelected;

            return (
              <div key={name} className="relative group">
                <button
                  type="button"
                  className={`w-11 h-11 rounded-full transition-all flex items-center justify-center cursor-pointer relative ${
                    isActive
                      ? "bg-blue-600 text-white font-black shadow-md shadow-blue-500/30 scale-105"
                      : "text-slate-600 hover:text-slate-950 hover:bg-slate-100/90"
                  }`}
                  onClick={() => {
                    if (name === "home" && onNavigateHome && activeNav !== "home" && activeNav !== "templates") {
                      onNavigateHome();
                      return;
                    }
                    if (name === "profile") {
                      if (activeNav !== "account" && onNavigateAccount) {
                        onNavigateAccount();
                        return;
                      }
                      setView(view === "profile" ? "default" : "profile");
                      return;
                    }
                    if (name === "like") {
                      if (onNavigateFavorites) {
                        onNavigateFavorites();
                        return;
                      }
                      setView(view === "like" ? "default" : "like");
                      return;
                    }
                    if (name === "saved") {
                      if (onNavigateSaved) {
                        onNavigateSaved();
                        return;
                      }
                      setView(view === "saved" ? "default" : "saved");
                      return;
                    }
                    setView(view === name ? "default" : (name as any));
                  }}
                  title={label}
                >
                  {isAvatar ? (
                    <div
                      className={cn(
                        "w-7 h-7 rounded-full overflow-hidden border flex items-center justify-center text-[11px] font-bold transition-all",
                        isActive
                          ? "border-white ring-2 ring-white/80 bg-blue-100 text-blue-900 shadow-xs"
                          : "border-slate-300/80 bg-slate-200 text-slate-800"
                      )}
                    >
                      {currentUser?.avatar ? (
                        <img src={currentUser.avatar} alt="User" className="w-full h-full object-cover" />
                      ) : (
                        <span>{(currentUser?.name || "Y")[0].toUpperCase()}</span>
                      )}
                    </div>
                  ) : (
                    <Icon className="w-5 h-5 transition-transform active:scale-90" />
                  )}

                  {/* Badge for Saved & Liked items */}
                  {name === "saved" && savedTemplates.length > 0 && (
                    <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-blue-600 ring-1.5 ring-white" />
                  )}
                  {name === "like" && likedTemplates.length > 0 && (
                    <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-rose-500 ring-1.5 ring-white" />
                  )}
                </button>

                {/* Tooltip on More Options */}
                {name === "more" && view === "more" && (
                  <div className="absolute -top-7 right-0 bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-md whitespace-nowrap pointer-events-none animate-in fade-in duration-150">
                    More Options
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Informational Policy / About Modal — Anchored Directly Above Center Floating Nav */}
      {activeInfoModal && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end items-center p-4 pb-24 sm:pb-28 bg-slate-950/40 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setActiveInfoModal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-2xl p-6 text-slate-900 space-y-3 relative mb-2 animate-in zoom-in-95 slide-in-from-bottom-4 duration-200"
          >
            <button
              type="button"
              onClick={() => setActiveInfoModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                {activeInfoModal === "about" && <Info className="w-4 h-4" />}
                {activeInfoModal === "terms" && <FileText className="w-4 h-4" />}
                {activeInfoModal === "privacy" && <ShieldCheck className="w-4 h-4" />}
                {activeInfoModal === "payment" && <CreditCard className="w-4 h-4" />}
                {activeInfoModal === "refund" && <RotateCcw className="w-4 h-4" />}
                {activeInfoModal === "settings" && <Settings className="w-4 h-4" />}
              </div>
              <h3 className="text-base font-extrabold capitalize">
                {activeInfoModal === "about" && "About Marqwon CMS"}
                {activeInfoModal === "terms" && "Terms of Service"}
                {activeInfoModal === "privacy" && "Privacy Policy"}
                {activeInfoModal === "payment" && "Payment Policy"}
                {activeInfoModal === "refund" && "Refund Policy"}
                {activeInfoModal === "settings" && "Platform Preferences"}
              </h3>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {activeInfoModal === "about" &&
                "Marqwon CMS provides enterprise-grade visual website authoring, automated subdomain deployment, and multi-tenant store portals with seamless real-time preview."}
              {activeInfoModal === "terms" &&
                "By using Marqwon CMS, you agree to our standard terms of service regarding content ownership, automated publishing, and subdomain allocations."}
              {activeInfoModal === "privacy" &&
                "Your project files, credentials, and published domains are encrypted and isolated under strict role-based access policies."}
              {activeInfoModal === "payment" &&
                "Subscriptions and template licenses are billed securely through encrypted gateways. Upgrades take effect immediately across all active workspaces."}
              {activeInfoModal === "refund" &&
                "We offer a 14-day satisfaction guarantee for all premium template licenses and subscription tiers."}
              {activeInfoModal === "settings" &&
                "Manage editor auto-save intervals, default theme presets, and live publishing deployment endpoints."}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setActiveInfoModal(null)}
                className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BottomMenu;
