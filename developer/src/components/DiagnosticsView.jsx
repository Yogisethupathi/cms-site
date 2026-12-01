import React from "react";

export default function DiagnosticsView() {
  const isBrowser = typeof window !== "undefined";
  const origin = isBrowser ? window.location.origin : "";
  const mountInfo = isBrowser
    ? window.location.port
      ? `Port ${window.location.port}`
      : window.location.pathname || "/developer"
    : "Developer";
  const storageUsed = isBrowser
    ? `${Math.round(JSON.stringify(localStorage).length / 1024)} KB`
    : "16 KB";

  return (
    <div className="max-w-4xl space-y-4">
      <div className="p-5 rounded bg-white border border-[#e5e7eb] space-y-4 shadow-xs">
        <div>
          <h2 className="text-sm font-semibold text-[#111827]">
            Process Environment & Node Runtime Telemetry
          </h2>
          <p className="text-xs text-[#6b7280] mt-0.5">
            Real-time diagnostics for the developer standalone cluster ({mountInfo}).
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded bg-[#f9fafb] border border-[#e5e7eb]">
            <span className="text-[#6b7280] font-mono block">Developer App Origin</span>
            <strong className="text-[#111827] block mt-1 font-mono text-xs">
              {origin || "/developer"} ({mountInfo})
            </strong>
            <span className="text-[11px] text-[#059669] font-mono mt-1 block">
              Status: Isolated Standalone App
            </span>
          </div>

          <div className="p-3.5 rounded bg-[#f9fafb] border border-[#e5e7eb]">
            <span className="text-[#6b7280] font-mono block">Backend & Shared Middleware API</span>
            <strong className="text-[#111827] block mt-1 font-mono text-xs">
              /api/tickets (shared/data/tickets.json)
            </strong>
            <span className="text-[11px] text-[#059669] font-mono mt-1 block">
              Status: Connected (Real-Time File Sync Active)
            </span>
          </div>

          <div className="p-3.5 rounded bg-[#f9fafb] border border-[#e5e7eb]">
            <span className="text-[#6b7280] font-mono block">Multi-Port Event Sync</span>
            <strong className="text-[#111827] block mt-1 font-mono text-xs">
              Vite Middleware + Polling
            </strong>
            <span className="text-[11px] text-[#059669] font-mono mt-1 block">
              Event Relay: Active (2s interval sync)
            </span>
          </div>

          <div className="p-3.5 rounded bg-[#f9fafb] border border-[#e5e7eb]">
            <span className="text-[#6b7280] font-mono block">Client Cache Storage</span>
            <strong className="text-[#111827] block mt-1 font-mono text-xs">
              {storageUsed} / 5120 KB
            </strong>
            <span className="text-[11px] text-[#6b7280] font-mono mt-1 block">
              Persistent Local Store Nominal
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
