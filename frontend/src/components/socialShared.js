import {
  Instagram, Facebook, Twitter, Linkedin, Youtube, MessageCircle, Globe,
} from "lucide-react";

export const PLATFORMS = [
  { id: "facebook",  name: "Facebook",    Icon: Facebook,      color: "#1877F2", placeholder: "https://facebook.com/yourpage" },
  { id: "instagram", name: "Instagram",   Icon: Instagram,     color: "#E1306C", placeholder: "https://instagram.com/yourbrand" },
  { id: "youtube",   name: "YouTube",     Icon: Youtube,       color: "#FF0000", placeholder: "https://youtube.com/@yourchannel" },
  { id: "twitter",   name: "X / Twitter", Icon: Twitter,       color: "#0f172a", placeholder: "https://x.com/yourhandle" },
  { id: "linkedin",  name: "LinkedIn",    Icon: Linkedin,      color: "#0A66C2", placeholder: "https://linkedin.com/in/yourname" },
  { id: "whatsapp",  name: "WhatsApp",    Icon: MessageCircle, color: "#25D366", placeholder: "+91 98765 43210" },
  { id: "custom",    name: "Custom Link", Icon: Globe,         color: "#2563eb", placeholder: "https://yourwebsite.com" },
];

export function getPlatform(id) {
  return PLATFORMS.find((p) => p.id === id) || PLATFORMS[PLATFORMS.length - 1];
}

export function buildSocialUrl(platform, value) {
  const v = (value || "").trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  if (platform === "whatsapp") {
    const digits = v.replace(/[^\d]/g, "");
    return digits ? "https://wa.me/" + digits : "";
  }
  const h = v.replace(/^@/, "").replace(/^\/+/, "");
  if (platform === "instagram") return "https://instagram.com/" + h;
  if (platform === "facebook") return "https://facebook.com/" + h;
  if (platform === "twitter") return "https://x.com/" + h;
  if (platform === "linkedin") return "https://linkedin.com/in/" + h;
  if (platform === "youtube") return "https://youtube.com/@" + h;
  return "https://" + v;
}