import React from "react";
import {
  HardDrive,
  Image as ImageIcon,
  Globe,
  Code2,
  RefreshCw,
  Sparkles,
  Zap,
  TrendingUp,
  Server,
  Layers,
} from "lucide-react";
import { toast } from "../utils/toast.js";
import { ScrollLetterReveal } from "@shared/scrollcraft";

export default function CMSStorageQuotaView({ darkMode = false }) {
  const handleOptimizeStorage = () => {
    toast.success("Storage cache optimized! 480 MB reclaimed.");
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* ── 1. HEADER (CLAY ACCENTED) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <ScrollLetterReveal
              as="h1"
              text="Cloud Storage & Quota Allocation"
              className="text-2xl font-black tracking-tight text-[#0f172a]"
              mode="words"
            />
            {/* Clay Pill Badge */}
            <span className="px-3.5 py-1 rounded-full text-[11px] font-extrabold bg-[#ecfdf5] text-[#065f46] border-2 border-white shadow-[3px_5px_10px_rgba(16,185,129,0.18),inset_2px_2px_4px_rgba(255,255,255,0.9),inset_-2px_-2px_4px_rgba(16,185,129,0.12)]">
              Multi-Tenant Assets
            </span>
          </div>
          <ScrollLetterReveal
            as="p"
            text="Monitor cloud storage distribution, high-resolution media payloads, edge cache caches, and static website bundles"
            className="text-xs text-[#64748b] font-medium"
            delayMs={60}
            mode="words"
          />
        </div>
      </div>

      {/* ── 2. MAIN QUOTA PROGRESS CARD (CLAYMORPHISM HERO CARD) ── */}
      <div
        className="rounded-[30px] p-6 sm:p-7 border-2 border-white/90 transition-all duration-300 relative overflow-hidden bg-gradient-to-br from-white via-white to-slate-50/70"
        style={{
          boxShadow:
            "12px 18px 32px rgba(148, 163, 184, 0.22), -8px -8px 24px rgba(255, 255, 255, 0.95), inset 3px 3px 6px rgba(255, 255, 255, 0.95), inset -3px -3px 6px rgba(148, 163, 184, 0.12)",
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-5">
          <div className="flex items-center gap-4">
            {/* 3D Clay Icon Button */}
            <div
              className="w-13 h-13 rounded-2xl bg-gradient-to-br from-blue-400 via-blue-500 to-indigo-600 text-white flex items-center justify-center shrink-0 border-2 border-white/50"
              style={{
                boxShadow:
                  "6px 8px 16px rgba(59, 130, 246, 0.35), inset 2.5px 2.5px 5px rgba(255, 255, 255, 0.6), inset -2.5px -2.5px 5px rgba(0, 0, 0, 0.25)",
              }}
            >
              <HardDrive className="w-6 h-6 stroke-[2.2]" />
            </div>

            <div>
              <div className="text-base font-extrabold text-[#0f172a] flex items-center gap-2.5">
                <span>Global Workspace Storage</span>
                {/* Clay Sub-Badge */}
                <span
                  className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-white"
                  style={{
                    boxShadow:
                      "2px 3px 6px rgba(0, 0, 0, 0.06), inset 1.5px 1.5px 3px rgba(255, 255, 255, 0.9), inset -1.5px -1.5px 3px rgba(0, 0, 0, 0.05)",
                  }}
                >
                  Cloud SSD
                </span>
              </div>
              <div className="text-xs text-[#64748b] mt-0.5 font-medium">
                Enterprise Multi-Tenant Asset Bucket Tier
              </div>
            </div>
          </div>

          <div className="sm:text-right">
            <div className="text-3xl font-black font-mono-numbers text-[#0f172a] tracking-tight">
              3.42 GB <span className="text-sm font-normal text-[#94a3b8]">/ 15 GB</span>
            </div>
            <div className="text-xs font-mono-numbers text-emerald-700 font-bold flex sm:justify-end items-center gap-1.5 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
              <span>11.58 GB Available</span>
            </div>
          </div>
        </div>

        {/* ── Clay Debossed Inset Progress Bar Track ── */}
        <div
          className="w-full rounded-full h-4 p-1 flex gap-1 mb-4 border border-slate-200/50"
          style={{
            backgroundColor: "#f1f5f9",
            boxShadow:
              "inset 3px 3px 6px rgba(0, 0, 0, 0.08), inset -3px -3px 6px rgba(255, 255, 255, 0.95)",
          }}
        >
          {/* Media segment (Puffy clay tube) */}
          <div
            className="rounded-full h-full transition-all duration-300 relative group"
            style={{
              width: "12.3%",
              background: "linear-gradient(180deg, #60a5fa 0%, #2563eb 100%)",
              boxShadow:
                "0 2px 5px rgba(37, 99, 235, 0.35), inset 1px 1.5px 2px rgba(255, 255, 255, 0.65), inset -1px -1.5px 2px rgba(0, 0, 0, 0.2)",
            }}
            title="Media & Uploads: 1.84 GB (12.3%)"
          />
          {/* Sites segment (Puffy clay tube) */}
          <div
            className="rounded-full h-full transition-all duration-300 relative group"
            style={{
              width: "6.1%",
              background: "linear-gradient(180deg, #34d399 0%, #059669 100%)",
              boxShadow:
                "0 2px 5px rgba(5, 150, 105, 0.35), inset 1px 1.5px 2px rgba(255, 255, 255, 0.65), inset -1px -1.5px 2px rgba(0, 0, 0, 0.2)",
            }}
            title="Published Sites: 920 MB (6.1%)"
          />
          {/* Vectors & Code segment (Puffy clay tube) */}
          <div
            className="rounded-full h-full transition-all duration-300 relative group"
            style={{
              width: "4.4%",
              background: "linear-gradient(180deg, #a78bfa 0%, #7c3aed 100%)",
              boxShadow:
                "0 2px 5px rgba(124, 58, 237, 0.35), inset 1px 1.5px 2px rgba(255, 255, 255, 0.65), inset -1px -1.5px 2px rgba(0, 0, 0, 0.2)",
            }}
            title="Vectors & Code: 660 MB (4.4%)"
          />
        </div>

        {/* Legend Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#64748b] pt-3 border-t border-slate-100/90 shadow-[0_1px_0_rgba(255,255,255,0.8)]">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="flex items-center gap-2 font-mono-numbers text-slate-700">
              <span
                className="w-3 h-3 rounded-full bg-blue-500 border border-white"
                style={{
                  boxShadow:
                    "1px 2px 4px rgba(59, 130, 246, 0.4), inset 1px 1px 2px rgba(255, 255, 255, 0.7)",
                }}
              />
              <span className="font-bold text-slate-900">Media</span>
              <span className="text-slate-500 font-medium">(1.84 GB)</span>
            </span>

            <span className="flex items-center gap-2 font-mono-numbers text-slate-700">
              <span
                className="w-3 h-3 rounded-full bg-emerald-500 border border-white"
                style={{
                  boxShadow:
                    "1px 2px 4px rgba(16, 185, 129, 0.4), inset 1px 1px 2px rgba(255, 255, 255, 0.7)",
                }}
              />
              <span className="font-bold text-slate-900">Sites</span>
              <span className="text-slate-500 font-medium">(920 MB)</span>
            </span>

            <span className="flex items-center gap-2 font-mono-numbers text-slate-700">
              <span
                className="w-3 h-3 rounded-full bg-violet-500 border border-white"
                style={{
                  boxShadow:
                    "1px 2px 4px rgba(139, 92, 246, 0.4), inset 1px 1px 2px rgba(255, 255, 255, 0.7)",
                }}
              />
              <span className="font-bold text-slate-900">Vectors & Code</span>
              <span className="text-slate-500 font-medium">(660 MB)</span>
            </span>
          </div>

          {/* Clay Total Consumed Pill */}
          <span
            className="font-mono-numbers font-extrabold text-xs px-3.5 py-1 rounded-full bg-blue-50 text-blue-700 border-2 border-white"
            style={{
              boxShadow:
                "4px 6px 14px rgba(59, 130, 246, 0.16), inset 2px 2px 4px rgba(255, 255, 255, 0.95), inset -2px -2px 4px rgba(59, 130, 246, 0.12)",
            }}
          >
            22.8% Total Consumed
          </span>
        </div>
      </div>

      {/* ── 3. CLAYMORPHIC BREAKDOWN CARDS (3 TILES) ── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Media & Uploads Card */}
        <div
          className="rounded-[28px] p-5.5 space-y-3.5 transition-all duration-300 hover:-translate-y-1 group bg-gradient-to-br from-white via-white to-slate-50/60 border-2 border-white/90"
          style={{
            boxShadow:
              "10px 14px 26px rgba(148, 163, 184, 0.18), -8px -8px 20px rgba(255, 255, 255, 0.95), inset 3px 3px 6px rgba(255, 255, 255, 0.95), inset -3px -3px 6px rgba(148, 163, 184, 0.08)",
          }}
        >
          <div className="flex items-center justify-between">
            {/* 3D Clay Icon Button */}
            <div
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-400 via-blue-500 to-blue-600 text-white flex items-center justify-center border-2 border-white/40 group-hover:scale-105 transition-transform"
              style={{
                boxShadow:
                  "5px 7px 14px rgba(14, 165, 233, 0.32), inset 2px 2px 4px rgba(255, 255, 255, 0.6), inset -2px -2px 4px rgba(0, 0, 0, 0.2)",
              }}
            >
              <ImageIcon className="w-5 h-5 stroke-[2.2]" />
            </div>

            {/* Clay Pill Tag */}
            <span
              className="text-[11px] font-extrabold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-white font-mono-numbers"
              style={{
                boxShadow:
                  "3px 4px 8px rgba(59, 130, 246, 0.14), inset 1.5px 1.5px 3px rgba(255, 255, 255, 0.9), inset -1.5px -1.5px 3px rgba(59, 130, 246, 0.1)",
              }}
            >
              12.3% of pool
            </span>
          </div>

          <div>
            <h4 className="text-sm font-extrabold text-[#0f172a]">
              Media & Uploads
            </h4>
            <p className="text-xs text-[#64748b] mt-1 line-clamp-2 font-medium leading-relaxed">
              High-resolution product photos, restaurant banners and optimized WebP graphics
            </p>
          </div>

          <div className="pt-2.5 border-t border-slate-100 flex items-baseline justify-between">
            <span className="text-2xl font-black font-mono-numbers text-[#0f172a]">
              1.84 GB
            </span>
            <span className="text-[11px] text-slate-500 font-mono-numbers font-bold">
              142 CDN assets
            </span>
          </div>
        </div>

        {/* Published Sites Card */}
        <div
          className="rounded-[28px] p-5.5 space-y-3.5 transition-all duration-300 hover:-translate-y-1 group bg-gradient-to-br from-white via-white to-slate-50/60 border-2 border-white/90"
          style={{
            boxShadow:
              "10px 14px 26px rgba(148, 163, 184, 0.18), -8px -8px 20px rgba(255, 255, 255, 0.95), inset 3px 3px 6px rgba(255, 255, 255, 0.95), inset -3px -3px 6px rgba(148, 163, 184, 0.08)",
          }}
        >
          <div className="flex items-center justify-between">
            {/* 3D Clay Icon Button */}
            <div
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 via-teal-500 to-emerald-600 text-white flex items-center justify-center border-2 border-white/40 group-hover:scale-105 transition-transform"
              style={{
                boxShadow:
                  "5px 7px 14px rgba(16, 185, 129, 0.32), inset 2px 2px 4px rgba(255, 255, 255, 0.6), inset -2px -2px 4px rgba(0, 0, 0, 0.2)",
              }}
            >
              <Globe className="w-5 h-5 stroke-[2.2]" />
            </div>

            {/* Clay Pill Tag */}
            <span
              className="text-[11px] font-extrabold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-white font-mono-numbers"
              style={{
                boxShadow:
                  "3px 4px 8px rgba(16, 185, 129, 0.14), inset 1.5px 1.5px 3px rgba(255, 255, 255, 0.9), inset -1.5px -1.5px 3px rgba(16, 185, 129, 0.1)",
              }}
            >
              6.1% of pool
            </span>
          </div>

          <div>
            <h4 className="text-sm font-extrabold text-[#0f172a]">
              Published Sites
            </h4>
            <p className="text-xs text-[#64748b] mt-1 line-clamp-2 font-medium leading-relaxed">
              HTML bundle payloads, static block trees, domain routing records and custom styles
            </p>
          </div>

          <div className="pt-2.5 border-t border-slate-100 flex items-baseline justify-between">
            <span className="text-2xl font-black font-mono-numbers text-[#0f172a]">
              920 MB
            </span>
            <span className="text-[11px] text-slate-500 font-mono-numbers font-bold">
              4 edge sites
            </span>
          </div>
        </div>

        {/* Vectors & Code Assets Card */}
        <div
          className="rounded-[28px] p-5.5 space-y-3.5 transition-all duration-300 hover:-translate-y-1 group bg-gradient-to-br from-white via-white to-slate-50/60 border-2 border-white/90"
          style={{
            boxShadow:
              "10px 14px 26px rgba(148, 163, 184, 0.18), -8px -8px 20px rgba(255, 255, 255, 0.95), inset 3px 3px 6px rgba(255, 255, 255, 0.95), inset -3px -3px 6px rgba(148, 163, 184, 0.08)",
          }}
        >
          <div className="flex items-center justify-between">
            {/* 3D Clay Icon Button */}
            <div
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-400 via-purple-500 to-indigo-600 text-white flex items-center justify-center border-2 border-white/40 group-hover:scale-105 transition-transform"
              style={{
                boxShadow:
                  "5px 7px 14px rgba(139, 92, 246, 0.32), inset 2px 2px 4px rgba(255, 255, 255, 0.6), inset -2px -2px 4px rgba(0, 0, 0, 0.2)",
              }}
            >
              <Code2 className="w-5 h-5 stroke-[2.2]" />
            </div>

            {/* Clay Pill Tag */}
            <span
              className="text-[11px] font-extrabold text-violet-700 bg-violet-50 px-3 py-1 rounded-full border border-white font-mono-numbers"
              style={{
                boxShadow:
                  "3px 4px 8px rgba(139, 92, 246, 0.14), inset 1.5px 1.5px 3px rgba(255, 255, 255, 0.9), inset -1.5px -1.5px 3px rgba(139, 92, 246, 0.1)",
              }}
            >
              4.4% of pool
            </span>
          </div>

          <div>
            <h4 className="text-sm font-extrabold text-[#0f172a]">
              Vectors & Code Assets
            </h4>
            <p className="text-xs text-[#64748b] mt-1 line-clamp-2 font-medium leading-relaxed">
              SVG icons, brand typography files, QR code assets and schema configurations
            </p>
          </div>

          <div className="pt-2.5 border-t border-slate-100 flex items-baseline justify-between">
            <span className="text-2xl font-black font-mono-numbers text-[#0f172a]">
              660 MB
            </span>
            <span className="text-[11px] text-slate-500 font-mono-numbers font-bold">
              28 bundles
            </span>
          </div>
        </div>
      </div>

      {/* ── 4. CLAYMORPHIC ACTION BANNER ── */}
      <div
        className="rounded-[26px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-2 border-white/90 bg-gradient-to-br from-white via-white to-slate-50/70"
        style={{
          boxShadow:
            "10px 14px 26px rgba(148, 163, 184, 0.18), -8px -8px 20px rgba(255, 255, 255, 0.95), inset 3px 3px 6px rgba(255, 255, 255, 0.95), inset -3px -3px 6px rgba(148, 163, 184, 0.08)",
        }}
      >
        <div>
          <h4 className="text-sm font-extrabold text-[#0f172a] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>Optimize & Purge Cache</span>
          </h4>
          <p className="text-xs text-[#64748b] mt-0.5 font-medium">
            Clean unreferenced temporary images and compress static snapshots to free up quota
          </p>
        </div>

        {/* 3D Tactile Clay Button */}
        <button
          type="button"
          onClick={handleOptimizeStorage}
          className="px-5 py-2.5 rounded-2xl bg-gradient-to-b from-slate-800 to-slate-950 text-white font-bold text-xs transition-all shrink-0 flex items-center gap-2.5 cursor-pointer active:scale-95 border border-slate-700/80 hover:-translate-y-0.5"
          style={{
            boxShadow:
              "6px 8px 16px rgba(15, 23, 42, 0.35), inset 2px 2px 3.5px rgba(255, 255, 255, 0.3), inset -2px -2px 3.5px rgba(0, 0, 0, 0.5)",
          }}
        >
          <RefreshCw className="w-3.5 h-3.5 text-blue-400 stroke-[2.5]" />
          <span>Optimize Storage</span>
        </button>
      </div>
    </div>
  );
}
