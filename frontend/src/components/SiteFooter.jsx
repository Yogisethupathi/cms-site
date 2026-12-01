import { useState } from "react";
import { createPortal } from "react-dom";
import ToolkitText from "./ToolkitText.jsx";
import ScrollReveal from "./ScrollReveal.jsx";
import {
  Facebook, Instagram, Youtube, Twitter, Linkedin, Globe,
  Plus, Pencil, Trash2, ExternalLink, Settings, X, Check,
  Link2, ChevronUp, Share2, Video, Sparkles
} from "lucide-react";

export const DEFAULT_SOCIAL_LINKS = [
  {
    id: "link-fb",
    platform: "facebook",
    label: "Facebook",
    url: "https://facebook.com",
    active: true,
  },
  {
    id: "link-ig",
    platform: "instagram",
    label: "Instagram",
    url: "https://instagram.com",
    active: true,
  },
  {
    id: "link-yt",
    platform: "youtube",
    label: "YouTube",
    url: "https://youtube.com",
    active: true,
  },
];

export const PLATFORM_INFO = {
  facebook: {
    name: "Facebook",
    icon: Facebook,
    color: "#1877F2",
    bgClass: "hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2]",
    placeholder: "https://facebook.com/yourpage",
  },
  instagram: {
    name: "Instagram",
    icon: Instagram,
    color: "#E4405F",
    bgClass: "hover:bg-gradient-to-tr hover:from-amber-500 hover:via-rose-500 hover:to-purple-600 hover:text-white hover:border-transparent",
    placeholder: "https://instagram.com/yourhandle",
  },
  youtube: {
    name: "YouTube",
    icon: Youtube,
    color: "#FF0000",
    bgClass: "hover:bg-[#FF0000] hover:text-white hover:border-[#FF0000]",
    placeholder: "https://youtube.com/@yourchannel or video URL",
  },
  twitter: {
    name: "X (Twitter)",
    icon: Twitter,
    color: "#000000",
    bgClass: "hover:bg-black hover:text-white hover:border-black",
    placeholder: "https://x.com/yourhandle",
  },
  linkedin: {
    name: "LinkedIn",
    icon: Linkedin,
    color: "#0A66C2",
    bgClass: "hover:bg-[#0A66C2] hover:text-white hover:border-[#0A66C2]",
    placeholder: "https://linkedin.com/company/yourbrand",
  },
  custom: {
    name: "Custom Website",
    icon: Globe,
    color: "#3b82f6",
    bgClass: "hover:bg-blue-600 hover:text-white hover:border-blue-600",
    placeholder: "https://yourwebsite.com",
  },
};

// Extract youtube video id from standard URLs
function extractYouTubeId(url) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

export default function SiteFooter({
  data,
  onUpdate,
  previewMode = false,
  deviceMode = "desktop",
  siteName = "Site",
  showToast,
}) {
  const footerData = {
    copyright: `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`,
    tagline: "Follow us on social media for daily updates and specials.",
    theme: "light", // "light" | "dark" | "slate"
    align: "center", // "left" | "center" | "split"
    styleVariant: "brand", // "brand" | "monochrome" | "pill"
    socialLinks: DEFAULT_SOCIAL_LINKS,
    embeddedVideoUrl: "",
    ...data,
  };

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState(null); // link object to edit or null for new
  const [selectedPlatform, setSelectedPlatform] = useState("youtube");
  const [urlInput, setUrlInput] = useState("");
  const [labelInput, setLabelInput] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [videoEmbedModalOpen, setVideoEmbedModalOpen] = useState(false);
  const [videoUrlInput, setVideoUrlInput] = useState(footerData.embeddedVideoUrl || "");

  const updateFooter = (patch) => {
    onUpdate?.((prev) => ({
      ...(prev || {}),
      ...patch,
    }));
  };

  const openAddModal = (platform = "facebook") => {
    setEditingLink(null);
    setSelectedPlatform(platform);
    setUrlInput("");
    setLabelInput(PLATFORM_INFO[platform]?.name || "Link");
    setModalOpen(true);
  };

  const openEditModal = (link, e) => {
    e?.stopPropagation();
    setEditingLink(link);
    setSelectedPlatform(link.platform);
    setUrlInput(link.url);
    setLabelInput(link.label || PLATFORM_INFO[link.platform]?.name || "Link");
    setModalOpen(true);
  };

  const handleSaveLink = () => {
    let formattedUrl = urlInput.trim();
    if (!formattedUrl) {
      showToast?.("Please provide a valid URL");
      return;
    }
    if (!/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = "https://" + formattedUrl;
    }

    let updatedLinks;
    if (editingLink) {
      updatedLinks = footerData.socialLinks.map((l) =>
        l.id === editingLink.id
          ? {
              ...l,
              platform: selectedPlatform,
              url: formattedUrl,
              label: labelInput.trim() || PLATFORM_INFO[selectedPlatform]?.name,
            }
          : l
      );
      showToast?.("Social link updated!");
    } else {
      const newLink = {
        id: `link-${Date.now()}`,
        platform: selectedPlatform,
        url: formattedUrl,
        label: labelInput.trim() || PLATFORM_INFO[selectedPlatform]?.name,
        active: true,
      };
      updatedLinks = [...footerData.socialLinks, newLink];
      showToast?.(`Added ${PLATFORM_INFO[selectedPlatform]?.name} embed!`);
    }

    updateFooter({ socialLinks: updatedLinks });
    setModalOpen(false);
  };

  const handleDeleteLink = (id, e) => {
    e?.stopPropagation();
    const updatedLinks = footerData.socialLinks.filter((l) => l.id !== id);
    updateFooter({ socialLinks: updatedLinks });
    showToast?.("Link removed from footer");
  };

  const handleSaveVideoEmbed = () => {
    const trimmed = videoUrlInput.trim();
    updateFooter({ embeddedVideoUrl: trimmed });
    setVideoEmbedModalOpen(false);
    showToast?.(trimmed ? "YouTube video embedded in footer!" : "Removed embedded video");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Background style classes
  const themeClasses = {
    light: "bg-gray-50/90 text-gray-700 border-t border-gray-200/90",
    dark: "bg-gray-900 text-gray-200 border-t border-gray-800",
    slate: "bg-slate-800 text-slate-100 border-t border-slate-700",
  }[footerData.theme || "light"];

  const ytVideoId = extractYouTubeId(footerData.embeddedVideoUrl);

  return (
    <footer className={`relative group/footer transition-colors duration-200 ${themeClasses}`}>
      
      {/* Editor Hover Chrome (Only in Edit Mode) */}
      {!previewMode && (
        <div className={`absolute top-2 right-4 flex items-center gap-1.5 transition-opacity z-20 ${
          settingsOpen ? "opacity-100" : "opacity-0 group-hover/footer:opacity-100"
        }`}>
          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-500 text-white shadow-xs">
            Default Site Footer
          </span>

          <button
            onClick={() => setVideoEmbedModalOpen(true)}
            title="Embed YouTube Video"
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/95 text-gray-700 hover:text-red-600 hover:bg-white text-xs font-semibold shadow-xs border border-gray-200 transition-all"
          >
            <Video className="w-3.5 h-3.5 text-red-500" />
            <span>Embed Video</span>
          </button>

          <button
            onClick={() => openAddModal("facebook")}
            title="Embed Social Links (Facebook, Instagram, YouTube)"
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-xs transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Embed Link</span>
          </button>

          <button
            onClick={() => setSettingsOpen(!settingsOpen)}
            title="Footer Theme & Style Settings"
            className="p-1.5 rounded-lg bg-white/95 hover:bg-white text-gray-700 border border-gray-200 shadow-xs transition-all"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Settings Panel Dropdown - Positioned cleanly above footer to avoid clipping & overlap */}
      {!previewMode && settingsOpen && (
        <div className="absolute bottom-full right-4 mb-3 w-72 bg-white rounded-2xl shadow-2xl border border-gray-200/90 p-4 z-40 text-xs text-gray-800 space-y-3 animate-in fade-in zoom-in-95">
          <div className="flex items-center justify-between border-b border-gray-100 pb-2">
            <span className="font-bold text-gray-900">Footer Options</span>
            <button onClick={() => setSettingsOpen(false)} className="text-gray-400 hover:text-gray-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div>
            <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1.5">Theme Palette</label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: "light", name: "Light", color: "#f9fafb" },
                { id: "dark", name: "Dark", color: "#111827" },
                { id: "slate", name: "Slate", color: "#1e293b" }
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => updateFooter({ theme: t.id })}
                  className={`py-1.5 px-2 rounded-lg border text-center font-medium transition-all ${
                    footerData.theme === t.id
                      ? "border-blue-500 ring-2 ring-blue-500/20 text-blue-600 font-bold"
                      : "border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1.5">Icon Style</label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: "brand", name: "Brand Colors" },
                { id: "monochrome", name: "Monochrome" },
                { id: "pill", name: "Pill Badges" }
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => updateFooter({ styleVariant: s.id })}
                  className={`py-1.5 px-1 rounded-lg border text-center text-[11px] transition-all ${
                    footerData.styleVariant === s.id
                      ? "border-blue-500 ring-2 ring-blue-500/20 text-blue-600 font-bold"
                      : "border-gray-200 hover:border-gray-300 text-gray-600"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-gray-100 flex gap-2">
            <button
              onClick={() => openAddModal("instagram")}
              className="w-full py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-center transition-colors"
            >
              + Add Social Embed
            </button>
          </div>
        </div>
      )}

      {/* Main Footer Content Container */}
      <ScrollReveal>
        <div className={`max-w-5xl mx-auto ${deviceMode === "mobile" ? "px-4 py-6" : "px-6 py-10"}`}>
        
        {/* Optional Embedded YouTube Player */}
        {ytVideoId && (
          <div className="mb-8 max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold flex items-center gap-1.5 opacity-75">
                <Youtube className="w-4 h-4 text-red-600 fill-red-600" /> Featured Video
              </span>
              {!previewMode && (
                <button
                  onClick={() => updateFooter({ embeddedVideoUrl: "" })}
                  className="text-xs text-red-500 hover:underline"
                >
                  Remove Embed
                </button>
              )}
            </div>
            <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-lg border border-gray-200/50 bg-black">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube-nocookie.com/embed/${ytVideoId}`}
                title="Embedded YouTube video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          
          {/* Left / Center Info */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-base tracking-tight text-current">
                {siteName || "Your Site"}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-current/10 font-semibold opacity-80">
                Official
              </span>
            </div>

            {/* Editable Tagline */}
            <ToolkitText
              id="footer-tagline"
              label="Footer Tagline"
              value={footerData.tagline}
              onChange={(v) => updateFooter({ tagline: v })}
              previewMode={previewMode}
              tag="div"
              className="text-xs opacity-70 outline-none max-w-md"
            />

            {/* Editable Copyright */}
            <ToolkitText
              id="footer-copyright"
              label="Footer Copyright"
              value={footerData.copyright}
              onChange={(v) => updateFooter({ copyright: v })}
              previewMode={previewMode}
              tag="div"
              className="text-[11px] opacity-60 font-mono pt-1 outline-none"
            />
          </div>

          {/* Social Links & Embeds Area */}
          <div className="flex flex-col items-center md:items-end gap-3">
            
            <div className="flex items-center gap-1.5 text-xs font-semibold opacity-75">
              <span>Connect with us</span>
              <Share2 className="w-3.5 h-3.5" />
            </div>

            {/* Social Badges Row */}
            <div className="flex items-center gap-2.5 flex-wrap justify-center">
              {footerData.socialLinks.map((link) => {
                const info = PLATFORM_INFO[link.platform] || PLATFORM_INFO.custom;
                const IconComponent = info.icon;

                // Render in Preview Mode (Direct Clickable Links)
                if (previewMode) {
                  return (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`${link.label || info.name} (${link.url})`}
                      className={`group/btn flex items-center justify-center transition-all duration-200 shadow-2xs ${
                        footerData.styleVariant === "pill"
                          ? "px-3 py-1.5 rounded-full text-xs font-semibold gap-1.5 border border-current/20 bg-current/5 hover:scale-105"
                          : "w-9 h-9 rounded-xl border border-current/20 bg-current/5 hover:scale-110"
                      } ${info.bgClass}`}
                    >
                      <IconComponent className="w-4 h-4 transition-transform group-hover/btn:scale-110" />
                      {footerData.styleVariant === "pill" && (
                        <span>{link.label || info.name}</span>
                      )}
                    </a>
                  );
                }

                // Render in Edit Mode (With Quick Hover Edit/Delete Handles)
                return (
                  <div key={link.id} className="relative group/linkitem">
                    <button
                      onClick={(e) => openEditModal(link, e)}
                      title={`Click to edit ${link.label || info.name} link (${link.url})`}
                      className={`flex items-center justify-center transition-all duration-200 border border-current/20 bg-current/5 hover:scale-105 ${
                        footerData.styleVariant === "pill"
                          ? "px-3 py-1.5 rounded-full text-xs font-semibold gap-1.5"
                          : "w-9 h-9 rounded-xl"
                      } ${info.bgClass}`}
                    >
                      <IconComponent className="w-4 h-4" />
                      {footerData.styleVariant === "pill" && (
                        <span>{link.label || info.name}</span>
                      )}
                    </button>

                    {/* Quick remove button */}
                    <button
                      onClick={(e) => handleDeleteLink(link.id, e)}
                      title="Remove link"
                      className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 text-white flex items-center justify-center opacity-0 group-hover/linkitem:opacity-100 shadow hover:scale-110 transition-all z-10"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                );
              })}

              {/* Add New Embed Quick Button (Edit Mode Only) */}
              {!previewMode && (
                <button
                  onClick={() => openAddModal("instagram")}
                  title="Add / Embed Facebook, Instagram, YouTube link"
                  className="w-9 h-9 rounded-xl border border-dashed border-current/30 hover:border-blue-500 hover:text-blue-500 flex items-center justify-center text-xs transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Back to Top */}
            <button
              onClick={scrollToTop}
              className="text-[11px] opacity-60 hover:opacity-100 flex items-center gap-1 transition-opacity pt-1"
            >
              <ChevronUp className="w-3 h-3" /> Back to top
            </button>
          </div>
        </div>
      </div>
      </ScrollReveal>

      {/* Embed Link Modal */}
      {modalOpen && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-[999999] animate-in fade-in overflow-y-auto">
          <div className="bg-white/95 backdrop-blur-2xl rounded-2xl sm:rounded-3xl max-w-md w-full p-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35),0_0_0_1px_rgba(255,255,255,0.8)] border border-white/70 text-gray-900 animate-in zoom-in-95 my-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <Link2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">
                    {editingLink ? "Edit Social Embed" : "Embed Social Link"}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Add interactive Facebook, Instagram, or YouTube links to the footer
                  </p>
                </div>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Platform Selector */}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-2">Select Platform</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "facebook", label: "Facebook", icon: Facebook, color: "#1877F2" },
                    { id: "instagram", label: "Instagram", icon: Instagram, color: "#E4405F" },
                    { id: "youtube", label: "YouTube", icon: Youtube, color: "#FF0000" },
                    { id: "twitter", label: "X / Twitter", icon: Twitter, color: "#000000" },
                    { id: "linkedin", label: "LinkedIn", icon: Linkedin, color: "#0A66C2" },
                    { id: "custom", label: "Custom Link", icon: Globe, color: "#3b82f6" }
                  ].map((p) => {
                    const Icon = p.icon;
                    const isSelected = selectedPlatform === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSelectedPlatform(p.id);
                          if (!labelInput || Object.values(PLATFORM_INFO).some(inf => inf.name === labelInput)) {
                            setLabelInput(p.label);
                          }
                        }}
                        className={`p-2 rounded-xl border flex flex-col items-center gap-1.5 text-xs transition-all ${
                          isSelected
                            ? "border-blue-600 bg-blue-50/70 text-blue-900 font-bold shadow-xs"
                            : "border-gray-200 hover:border-gray-300 text-gray-600"
                        }`}
                      >
                        <Icon className="w-5 h-5" style={{ color: p.color }} />
                        <span>{p.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* URL input */}
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  Profile / Channel URL <span className="text-red-500">*</span>
                </label>
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder={PLATFORM_INFO[selectedPlatform]?.placeholder || "https://..."}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 font-sans"
                  autoFocus
                />
              </div>

              {/* Custom Display Label */}
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  Display Label (Optional)
                </label>
                <input
                  type="text"
                  value={labelInput}
                  onChange={(e) => setLabelInput(e.target.value)}
                  placeholder="e.g. Follow us on Instagram"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveLink}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>{editingLink ? "Save Changes" : "Embed Link"}</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Embed YouTube Video Modal */}
      {videoEmbedModalOpen && typeof document !== "undefined" && createPortal(
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 z-[999999] animate-in fade-in overflow-y-auto">
          <div className="bg-white/95 backdrop-blur-2xl rounded-2xl sm:rounded-3xl max-w-md w-full p-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.35),0_0_0_1px_rgba(255,255,255,0.8)] border border-white/70 text-gray-900 animate-in zoom-in-95 my-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-red-50 text-red-600">
                  <Youtube className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">Embed YouTube Video in Footer</h3>
                  <p className="text-xs text-gray-500">Showcase a trailer, review, or welcome video at the bottom of your site</p>
                </div>
              </div>
              <button
                onClick={() => setVideoEmbedModalOpen(false)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-700 block mb-1">
                  YouTube Video Link
                </label>
                <input
                  type="url"
                  value={videoUrlInput}
                  onChange={(e) => setVideoUrlInput(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300 focus:outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                />
                <p className="text-[11px] text-gray-400 mt-1">
                  Paste any public YouTube URL. Leave blank to remove.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                onClick={() => setVideoEmbedModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveVideoEmbed}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-md transition-all flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Save Embed</span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

    </footer>
  );
}
