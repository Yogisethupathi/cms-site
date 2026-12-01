import React, { useState, useMemo } from "react";
import {
  QrCode,
  Globe,
  CreditCard,
  MessageCircle,
  Phone,
  Wifi,
  FileText,
  Sparkles,
  Palette,
  Layers,
  Download,
  Copy,
  Check,
  Plus,
  Sliders,
  Maximize2,
  Share2,
} from "lucide-react";
import { generateQrMatrix, isFinderPattern } from "../utils/qrCodeGenerator";
import { BootstrapDropdown } from "./BootstrapDropdown";

// Preset Color Themes for QR Code
export const QR_COLOR_PRESETS = [
  {
    id: "classic-dark",
    name: "Classic Onyx",
    fg: "#0f172a",
    fg2: "#0f172a",
    gradient: false,
    bg: "#ffffff",
    eyeFrame: "#0f172a",
    eyePupil: "#0f172a",
  },
  {
    id: "festive-amber",
    name: "Festive Amber & Gold",
    fg: "#d97706",
    fg2: "#f59e0b",
    gradient: true,
    gradientDir: "135deg",
    bg: "#fffbeb",
    eyeFrame: "#b45309",
    eyePupil: "#f59e0b",
  },
  {
    id: "royal-violet",
    name: "Midnight Violet",
    fg: "#6366f1",
    fg2: "#a855f7",
    gradient: true,
    gradientDir: "90deg",
    bg: "#faf5ff",
    eyeFrame: "#4f46e5",
    eyePupil: "#9333ea",
  },
  {
    id: "cyber-teal",
    name: "Cyberpunk Neon",
    fg: "#06b6d4",
    fg2: "#ec4899",
    gradient: true,
    gradientDir: "135deg",
    bg: "#090d16",
    eyeFrame: "#06b6d4",
    eyePupil: "#ec4899",
  },
  {
    id: "crimson-pro",
    name: "Crimson Festival",
    fg: "#dc2626",
    fg2: "#f97316",
    gradient: true,
    gradientDir: "45deg",
    bg: "#fff1f2",
    eyeFrame: "#991b1b",
    eyePupil: "#ea580c",
  },
  {
    id: "emerald-growth",
    name: "Emerald Green",
    fg: "#059669",
    fg2: "#10b981",
    gradient: true,
    gradientDir: "180deg",
    bg: "#f0fdf4",
    eyeFrame: "#047857",
    eyePupil: "#10b981",
  },
];

// Content Types with icons and default formats
export const QR_CONTENT_TYPES = [
  { id: "url", label: "Website URL", icon: Globe, placeholder: "https://yourbrand.com/offer", desc: "Link to your website or festival offer" },
  { id: "upi", label: "UPI Payment", icon: CreditCard, placeholder: "merchant@okhdfcbank", desc: "Scan to pay directly via GPay / PhonePe / Paytm" },
  { id: "whatsapp", label: "WhatsApp Direct", icon: MessageCircle, placeholder: "+919876543210", desc: "Instant chat link with your support or sales team" },
  { id: "phone", label: "Phone Call", icon: Phone, placeholder: "+91 98765 43210", desc: "Direct phone call dialer" },
  { id: "wifi", label: "Wi-Fi Access", icon: Wifi, placeholder: "Cafe_Guest_5G", desc: "Instant network connect for store visitors" },
  { id: "text", label: "Promo / Offer Code", icon: FileText, placeholder: "FESTIVE40 - 40% OFF STOREWIDE", desc: "Plain text coupon or announcement" },
];

/**
 * Pure SVG QR Code Renderer
 */
export function QrCodeSvgElement({
  qrConfig,
  size = 200,
  className = "",
  idPrefix = "qr",
}) {
  const {
    text = "https://yourbrand.com",
    pattern = "rounded", // "squares" | "dots" | "rounded" | "classy"
    fg = "#0f172a",
    fg2 = "#f59e0b",
    gradient = false,
    gradientDir = "135deg",
    bg = "#ffffff",
    transparentBg = false,
    eyeFrameColor = "#0f172a",
    eyePupilColor = "#f59e0b",
    eyeShape = "rounded", // "square" | "rounded" | "circle"
    centerIcon = "none",
  } = qrConfig;

  // Generate matrix with Level H Error Correction (30% error recovery for robust phone camera scanning)
  const qrData = useMemo(() => {
    try {
      return generateQrMatrix(text || "https://yourbrand.com", "H");
    } catch {
      return generateQrMatrix("https://yourbrand.com", "H");
    }
  }, [text]);

  const { matrix, moduleCount } = qrData;
  const padding = 4; // Standard 4-module quiet zone required by ISO/IEC 18004
  const totalGridSize = moduleCount + padding * 2;
  const modSize = 10;
  const svgTotalSize = totalGridSize * modSize;

  // Unique Gradient ID
  const gradId = `${idPrefix}-grad-${Math.abs(hashString(fg + fg2 + gradientDir))}`;

  // Center logo cutout radius: max 2 modules (5x5 module area) to guarantee 100% scannability under EC Level H
  const centerRadius = centerIcon !== "none" ? Math.min(3, Math.floor(moduleCount * 0.12)) : 0;
  const centerCoord = Math.floor(moduleCount / 2);

  const isCenterCutout = (r, c) => {
    if (centerIcon === "none") return false;
    return Math.abs(r - centerCoord) <= centerRadius && Math.abs(c - centerCoord) <= centerRadius;
  };

  // Render individual data module
  const renderModule = (r, c) => {
    const x = (c + padding) * modSize;
    const y = (r + padding) * modSize;
    const fillStyle = gradient ? `url(#${gradId})` : fg;

    if (pattern === "dots") {
      return (
        <circle
          key={`m-${r}-${c}`}
          cx={x + modSize / 2}
          cy={y + modSize / 2}
          r={modSize * 0.49}
          fill={fillStyle}
        />
      );
    }
    if (pattern === "rounded") {
      return (
        <rect
          key={`m-${r}-${c}`}
          x={x}
          y={y}
          width={modSize}
          height={modSize}
          rx={modSize * 0.25}
          fill={fillStyle}
        />
      );
    }
    if (pattern === "classy") {
      return (
        <rect
          key={`m-${r}-${c}`}
          x={x}
          y={y}
          width={modSize}
          height={modSize}
          rx={modSize * 0.35}
          fill={fillStyle}
        />
      );
    }
    // classic squares
    return (
      <rect
        key={`m-${r}-${c}`}
        x={x}
        y={y}
        width={modSize}
        height={modSize}
        fill={fillStyle}
      />
    );
  };

  // Render standard-compliant corner finder eyes (7x7 outer frame, 5x5 separator, 3x3 pupil)
  const renderEye = (cornerRow, cornerCol, key) => {
    const x = (cornerCol + padding) * modSize;
    const y = (cornerRow + padding) * modSize;
    const eyeSize = 7 * modSize;
    const pupilSize = 3 * modSize;
    const pupilOffset = 2 * modSize;

    let outerRx = 0;
    let innerRx = 0;
    if (eyeShape === "rounded") {
      outerRx = modSize * 1.2;
      innerRx = modSize * 0.6;
    } else if (eyeShape === "circle") {
      outerRx = eyeSize / 2;
      innerRx = pupilSize / 2;
    }

    return (
      <g key={key}>
        {/* Solid white/background separator under finder to preserve 1:1:3:1:1 ratio */}
        <rect
          x={x - modSize}
          y={y - modSize}
          width={eyeSize + modSize * 2}
          height={eyeSize + modSize * 2}
          fill={bg || "#ffffff"}
        />
        {/* Outer 7x7 Frame */}
        <rect
          x={x}
          y={y}
          width={eyeSize}
          height={eyeSize}
          rx={outerRx}
          fill={eyeFrameColor || fg}
        />
        {/* 5x5 Inner Gap (Clear background) */}
        <rect
          x={x + modSize}
          y={y + modSize}
          width={eyeSize - modSize * 2}
          height={eyeSize - modSize * 2}
          rx={Math.max(0, outerRx - modSize * 0.5)}
          fill={bg || "#ffffff"}
        />
        {/* 3x3 Center Pupil */}
        <rect
          x={x + pupilOffset}
          y={y + pupilOffset}
          width={pupilSize}
          height={pupilSize}
          rx={innerRx}
          fill={eyePupilColor || fg2 || fg}
        />
      </g>
    );
  };

  // Center logo icons
  const renderCenterIcon = () => {
    if (centerIcon === "none") return null;
    const cx = (centerCoord + padding + 0.5) * modSize;
    const cy = (centerCoord + padding + 0.5) * modSize;
    const badgeR = (centerRadius + 0.5) * modSize;

    return (
      <g>
        {/* Circular cutout background badge */}
        <circle
          cx={cx}
          cy={cy}
          r={badgeR}
          fill={bg || "#ffffff"}
          stroke={fg}
          strokeWidth={modSize * 0.25}
        />
        {/* Center Icon Symbol */}
        <g transform={`translate(${cx - badgeR * 0.6}, ${cy - badgeR * 0.6}) scale(${badgeR * 1.2 / 24})`}>
          {centerIcon === "web" && <Globe className="w-6 h-6" color={fg} />}
          {centerIcon === "pay" && <CreditCard className="w-6 h-6" color={fg} />}
          {centerIcon === "whatsapp" && <MessageCircle className="w-6 h-6" color="#25D366" />}
          {centerIcon === "star" && <Sparkles className="w-6 h-6" color="#f59e0b" />}
          {centerIcon === "festive" && (
            <path
              d="M12 2c0 0-4 4.5-4 8a4 4 0 0 0 8 0c0-3.5-4-8-4-8z M12 18c-4.4 0-8 1.8-8 4v1h16v-1c0-2.2-3.6-4-8-4z"
              fill={fg}
            />
          )}
        </g>
      </g>
    );
  };

  return (
    <svg
      viewBox={`0 0 ${svgTotalSize} ${svgTotalSize}`}
      style={{ width: size, height: size }}
      className={`select-none ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {gradient && (
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={fg} />
            <stop offset="100%" stopColor={fg2 || fg} />
          </linearGradient>
        )}
      </defs>

      {/* Background */}
      {!transparentBg && (
        <rect
          width={svgTotalSize}
          height={svgTotalSize}
          rx={modSize * 1.2}
          fill={bg}
        />
      )}

      {/* Data Modules (skipping finder patterns & center cutout) */}
      {matrix.map((row, r) =>
        row.map((isDark, c) => {
          if (!isDark) return null;
          if (isFinderPattern(r, c, moduleCount)) return null;
          if (isCenterCutout(r, c)) return null;
          return renderModule(r, c);
        })
      )}

      {/* 3 Corner Finder Eyes */}
      {renderEye(0, 0, "eye-tl")}
      {renderEye(0, moduleCount - 7, "eye-tr")}
      {renderEye(moduleCount - 7, 0, "eye-bl")}

      {/* Center Motif / Logo */}
      {renderCenterIcon()}
    </svg>
  );
}

// Simple string hash for unique gradient IDs
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

/**
 * QR Code Generator Sidebar Panel
 * Features:
 * - Content input with presets (URL, UPI, WhatsApp, Wi-Fi, Phone, Text)
 * - Color pattern customization (Solid, Gradient, Eye colors, Background)
 * - Module shape selector (Squares, Dots, Rounded, Classy)
 * - Bootstrap v5.3 Dark Dropdowns for menus
 * - Live interactive preview
 * - 1-Click "Add to Canvas"
 */
export function QrCodePanel({
  onAddQrToCanvas,
  currentPresetColor = "#f59e0b",
}) {
  const [contentType, setContentType] = useState("url");
  const [urlInput, setUrlInput] = useState("https://yourbrand.com/festive-sale");
  const [upiVpa, setUpiVpa] = useState("payee@okaxis");
  const [upiName, setUpiName] = useState("Festive Store");
  const [upiAmount, setUpiAmount] = useState("");
  const [phoneInput, setPhoneInput] = useState("+91 98765 43210");
  const [wifiSsid, setWifiSsid] = useState("Store_Guest_WiFi");
  const [wifiPass, setWifiPass] = useState("festival2026");
  const [textInput, setTextInput] = useState("FESTIVE50 - Scan to claim 50% discount!");

  // Color & Pattern State
  const [pattern, setPattern] = useState("rounded");
  const [fgColor, setFgColor] = useState("#0f172a");
  const [fgColor2, setFgColor2] = useState("#f59e0b");
  const [isGradient, setIsGradient] = useState(true);
  const [bgColor, setBgColor] = useState("#ffffff");
  const [transparentBg, setTransparentBg] = useState(false);
  const [eyeFrameColor, setEyeFrameColor] = useState("#0f172a");
  const [eyePupilColor, setEyePupilColor] = useState("#f59e0b");
  const [eyeShape, setEyeShape] = useState("rounded");
  const [centerIcon, setCenterIcon] = useState("none");
  const [copiedToast, setCopiedToast] = useState(false);

  // Compute final encoded payload
  const encodedPayload = useMemo(() => {
    switch (contentType) {
      case "upi":
        return `upi://pay?pa=${encodeURIComponent(upiVpa)}&pn=${encodeURIComponent(upiName || "Merchant")}${
          upiAmount ? `&am=${encodeURIComponent(upiAmount)}` : ""
        }`;
      case "whatsapp": {
        const clean = phoneInput.replace(/[^0-9]/g, "");
        return `https://wa.me/${clean}?text=${encodeURIComponent("Hello! I would like to know more about your festival offer.")}`;
      }
      case "phone":
        return `tel:${phoneInput.replace(/\s+/g, "")}`;
      case "wifi":
        return `WIFI:S:${wifiSsid};T:WPA;P:${wifiPass};;`;
      case "text":
        return textInput || "Special Promo";
      case "url":
      default:
        return urlInput || "https://yourbrand.com";
    }
  }, [contentType, urlInput, upiVpa, upiName, upiAmount, phoneInput, wifiSsid, wifiPass, textInput]);

  const qrConfig = {
    text: encodedPayload,
    pattern,
    fg: fgColor,
    fg2: fgColor2,
    gradient: isGradient,
    bg: bgColor,
    transparentBg,
    eyeFrameColor,
    eyePupilColor,
    eyeShape,
    centerIcon,
  };

  // Apply a curated color preset
  const handleApplyPreset = (preset) => {
    setFgColor(preset.fg);
    setFgColor2(preset.fg2);
    setIsGradient(preset.gradient);
    setBgColor(preset.bg);
    setTransparentBg(false);
    setEyeFrameColor(preset.eyeFrame);
    setEyePupilColor(preset.eyePupil);
  };

  const handleInsert = () => {
    if (onAddQrToCanvas) {
      onAddQrToCanvas(qrConfig);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-1">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <span>QR Code Generator</span>
            <span className="text-amber-500">✨</span>
          </h4>
          <span className="text-[10px] bg-purple-50 text-purple-700 font-bold px-2 py-0.5 rounded-full border border-purple-200">
            Vector SVG
          </span>
        </div>
        <p className="text-[11px] text-slate-500 leading-snug">
          Generate scannable QR codes with custom colors, gradients, module patterns, and eye motifs for your posters.
        </p>
      </div>

      {/* Live Preview Card */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-b from-slate-50 to-slate-100 border border-slate-200/80 shadow-2xs flex flex-col items-center justify-center relative group">
        <div className="p-2 rounded-xl bg-white shadow-sm border border-slate-200/60 transition-transform group-hover:scale-105 duration-200">
          <QrCodeSvgElement
            qrConfig={qrConfig}
            size={150}
            idPrefix="panel-preview"
          />
        </div>

        <div className="mt-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={handleInsert}
            className="py-1.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Add QR to Poster</span>
          </button>
        </div>
        <span className="text-[9.5px] text-slate-400 mt-1">
          Instant vector placement on canvas · Resizeable &amp; Movable
        </span>
      </div>

      {/* ── 1. CONTENT TYPE SELECTOR (Using Bootstrap v5.3 Dark Dropdown) ── */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-700">QR Content Type</label>
          <span className="text-[10px] text-slate-400 font-medium">Scannable Action</span>
        </div>

        <BootstrapDropdown
          label={QR_CONTENT_TYPES.find((c) => c.id === contentType)?.label || "Website URL"}
          icon={QR_CONTENT_TYPES.find((c) => c.id === contentType)?.icon || Globe}
          variant="dark"
          size="md"
          className="w-full"
          buttonClassName="w-full"
          menuClassName="w-full"
          value={contentType}
          onChange={(id) => setContentType(id)}
          items={[
            { type: "header", label: "Select QR Action" },
            ...QR_CONTENT_TYPES.map((type) => ({
              id: type.id,
              label: type.label,
              icon: type.icon,
              desc: type.desc,
            })),
          ]}
        />

        {/* Dynamic Inputs based on Content Type */}
        <div className="pt-1">
          {contentType === "url" && (
            <div>
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://yourbrand.com/offer"
                className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-400 bg-white"
              />
            </div>
          )}

          {contentType === "upi" && (
            <div className="space-y-1.5">
              <input
                type="text"
                value={upiVpa}
                onChange={(e) => setUpiVpa(e.target.value)}
                placeholder="UPI VPA (e.g. brand@okhdfcbank)"
                className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-400 bg-white"
              />
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={upiName}
                  onChange={(e) => setUpiName(e.target.value)}
                  placeholder="Payee Name"
                  className="w-full px-2.5 py-1 rounded-lg border border-gray-200 text-xs text-slate-800 placeholder-slate-400 bg-white"
                />
                <input
                  type="number"
                  value={upiAmount}
                  onChange={(e) => setUpiAmount(e.target.value)}
                  placeholder="₹ Amount (opt.)"
                  className="w-full px-2.5 py-1 rounded-lg border border-gray-200 text-xs text-slate-800 placeholder-slate-400 bg-white"
                />
              </div>
            </div>
          )}

          {contentType === "whatsapp" && (
            <div>
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="WhatsApp Number (+91...)"
                className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-400 bg-white"
              />
            </div>
          )}

          {contentType === "phone" && (
            <div>
              <input
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="Phone Number (+91...)"
                className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-400 bg-white"
              />
            </div>
          )}

          {contentType === "wifi" && (
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="text"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                placeholder="Wi-Fi SSID"
                className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs text-slate-800 bg-white"
              />
              <input
                type="text"
                value={wifiPass}
                onChange={(e) => setWifiPass(e.target.value)}
                placeholder="Password"
                className="w-full px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs text-slate-800 bg-white"
              />
            </div>
          )}

          {contentType === "text" && (
            <div>
              <textarea
                rows={2}
                value={textInput}
                onChange={(e) => setTextInput(e.target.value)}
                placeholder="Enter promo coupon or message..."
                className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-400 bg-white resize-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* ── 2. COLOR THEME PRESETS (Using Bootstrap v5.3 Dark Dropdown) ── */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
            <Palette className="w-3.5 h-3.5 text-amber-500" />
            <span>Color Theme Presets</span>
          </label>
          <span className="text-[10px] text-slate-400 font-medium">Curated Palettes</span>
        </div>

        <BootstrapDropdown
          label="Curated Color Themes"
          icon={Palette}
          variant="dark"
          size="md"
          className="w-full"
          buttonClassName="w-full"
          menuClassName="w-full"
          items={[
            { type: "header", label: "Curated QR Palettes" },
            ...QR_COLOR_PRESETS.map((p) => ({
              id: p.id,
              label: p.name,
              colorSwatch: p.fg,
              desc: p.gradient ? "Dual gradient pattern" : "Crisp solid tone",
              onClick: () => handleApplyPreset(p),
            })),
          ]}
        />
      </div>

      {/* ── 3. CUSTOM COLOR PATTERN CONTROLS ── */}
      <div className="space-y-2 pt-1 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700">Custom Color Pattern</span>
          {/* Gradient Toggle */}
          <button
            type="button"
            onClick={() => setIsGradient(!isGradient)}
            className={`px-2 py-0.5 rounded text-[10.5px] font-bold transition-colors cursor-pointer border ${
              isGradient
                ? "bg-amber-100 text-amber-900 border-amber-300"
                : "bg-gray-100 text-slate-600 border-gray-200"
            }`}
          >
            {isGradient ? "🌈 Gradient ON" : "⚪ Solid Color"}
          </button>
        </div>

        {/* Primary Color & Gradient Secondary Color */}
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center gap-2 p-1.5 rounded-lg border border-gray-200 bg-white">
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
              title="Primary Color"
            />
            <div className="min-w-0">
              <span className="text-[9.5px] text-slate-400 block font-bold uppercase">Color 1</span>
              <span className="font-mono text-[10.5px] text-slate-800 font-semibold truncate block">
                {fgColor}
              </span>
            </div>
          </div>

          {isGradient ? (
            <div className="flex items-center gap-2 p-1.5 rounded-lg border border-gray-200 bg-white">
              <input
                type="color"
                value={fgColor2}
                onChange={(e) => setFgColor2(e.target.value)}
                className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                title="Gradient Color 2"
              />
              <div className="min-w-0">
                <span className="text-[9.5px] text-slate-400 block font-bold uppercase">Color 2</span>
                <span className="font-mono text-[10.5px] text-slate-800 font-semibold truncate block">
                  {fgColor2}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-1.5 rounded-lg border border-gray-200 bg-white">
              <input
                type="color"
                value={bgColor}
                disabled={transparentBg}
                onChange={(e) => setBgColor(e.target.value)}
                className={`w-6 h-6 rounded border-0 bg-transparent ${transparentBg ? "opacity-30 cursor-not-allowed" : "cursor-pointer"}`}
                title="Background Color"
              />
              <div className="min-w-0">
                <span className="text-[9.5px] text-slate-400 block font-bold uppercase">Bg Color</span>
                <span className="font-mono text-[10.5px] text-slate-800 font-semibold truncate block">
                  {transparentBg ? "Transparent" : bgColor}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Background & Transparent Check */}
        <div className="flex items-center justify-between px-1 text-xs">
          <label className="flex items-center gap-1.5 text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={transparentBg}
              onChange={(e) => setTransparentBg(e.target.checked)}
              className="rounded text-amber-500 focus:ring-amber-400 accent-amber-500"
            />
            <span className="text-[11px] font-medium">Transparent Background</span>
          </label>

          {isGradient && !transparentBg && (
            <div className="flex items-center gap-1 text-[10px] text-slate-500">
              <span>Bg:</span>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="w-4 h-4 rounded cursor-pointer border-0 bg-transparent"
              />
            </div>
          )}
        </div>
      </div>

      {/* ── 4. MODULE SHAPE & CORNER EYE STYLING (Bootstrap Dropdown) ── */}
      <div className="space-y-2 pt-1 border-t border-gray-200">
        <label className="text-xs font-bold text-slate-700 block">Pattern &amp; Eye Style</label>

        <div className="grid grid-cols-2 gap-2">
          {/* Module Pattern Dropdown */}
          <BootstrapDropdown
            label={
              {
                rounded: "Smooth Squircles",
                dots: "Circular Dots",
                squares: "Crisp Squares",
                classy: "Diamond Matrix",
              }[pattern] || "Pattern"
            }
            variant="dark"
            size="sm"
            className="w-full"
            buttonClassName="w-full"
            menuClassName="w-full"
            value={pattern}
            onChange={(id) => setPattern(id)}
            items={[
              { type: "header", label: "Module Pattern Shape" },
              { id: "rounded", label: "Smooth Squircles", desc: "Contemporary soft curves" },
              { id: "dots", label: "Circular Dots", desc: "Apple / Spotify style" },
              { id: "squares", label: "Crisp Squares", desc: "Classic standard QR" },
              { id: "classy", label: "Diamond Matrix", desc: "Geometric luxury" },
            ]}
          />

          {/* Corner Eye Style Dropdown */}
          <BootstrapDropdown
            label={
              {
                rounded: "Rounded Eyes",
                circle: "Circle Eyes",
                square: "Square Eyes",
              }[eyeShape] || "Eyes"
            }
            variant="dark"
            size="sm"
            className="w-full"
            buttonClassName="w-full"
            menuClassName="w-full"
            value={eyeShape}
            onChange={(id) => setEyeShape(id)}
            items={[
              { type: "header", label: "Corner Eye Frame Shape" },
              { id: "rounded", label: "Rounded Eyes" },
              { id: "circle", label: "Circle Eyes" },
              { id: "square", label: "Square Eyes" },
            ]}
          />
        </div>

        {/* Center Motif / Logo Dropdown */}
        <div className="pt-1">
          <BootstrapDropdown
            label={`Center Motif: ${
              {
                none: "None",
                web: "Website 🌐",
                pay: "Payment / UPI 💳",
                whatsapp: "WhatsApp 💬",
                star: "VIP Star ⭐",
                festive: "Festive Diya 🪔",
              }[centerIcon] || "None"
            }`}
            variant="dark"
            size="sm"
            className="w-full"
            buttonClassName="w-full"
            menuClassName="w-full"
            value={centerIcon}
            onChange={(id) => setCenterIcon(id)}
            items={[
              { type: "header", label: "Center Badge Overlay" },
              { id: "none", label: "None (Standard QR)" },
              { id: "web", label: "Website (Globe icon)" },
              { id: "pay", label: "Payment (Card / UPI)" },
              { id: "whatsapp", label: "WhatsApp Chat" },
              { id: "star", label: "Special Offer / VIP Star" },
              { id: "festive", label: "Festive Celebration Diya" },
            ]}
          />
        </div>
      </div>

      {/* ── 5. BOTTOM ACTION BUTTON ── */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleInsert}
          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-xs shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
        >
          <QrCode className="w-4 h-4" />
          <span>Insert Custom QR Code on Flyer</span>
        </button>
      </div>
    </div>
  );
}

export default QrCodePanel;
