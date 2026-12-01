import React, { useState } from "react";

export default function LegalDocsView() {
  const [subTab, setSubTab] = useState("privacy");

  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex items-center gap-2 border-b border-[#e5e7eb] pb-3">
        <button
          type="button"
          onClick={() => setSubTab("privacy")}
          className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
            subTab === "privacy"
              ? "bg-[#111827] text-white"
              : "bg-white text-[#6b7280] hover:text-[#111827] border border-[#e5e7eb]"
          }`}
        >
          Privacy Policy
        </button>
        <button
          type="button"
          onClick={() => setSubTab("terms")}
          className={`px-3 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
            subTab === "terms"
              ? "bg-[#111827] text-white"
              : "bg-white text-[#6b7280] hover:text-[#111827] border border-[#e5e7eb]"
          }`}
        >
          Terms and Conditions
        </button>
      </div>

      {subTab === "privacy" ? (
        <div className="p-6 rounded bg-white border border-[#e5e7eb] space-y-4 text-xs text-[#374151] leading-relaxed shadow-xs">
          <div>
            <h2 className="text-sm font-semibold text-[#111827]">
              Enterprise Privacy & Data Handling Policy
            </h2>
            <p className="text-[11px] text-[#6b7280] mt-0.5">
              Compliant with GDPR, CCPA, and standard enterprise data protection frameworks.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-semibold text-[#111827] uppercase tracking-wider">
              1. Telemetry & Data Collection
            </h3>
            <p>
              The Developer Console monitors cluster availability, queue latency, and incoming bug tickets submitted by authorized store operators. We do not inspect end-user payment instrument numbers or sensitive customer passwords.
            </p>

            <h3 className="text-xs font-semibold text-[#111827] uppercase tracking-wider">
              2. Ticket Confidentiality & Tenant Separation
            </h3>
            <p>
              Developer tickets, database logs, and reproduction dumps are segregated per tenant ID. No cross-tenant data leakage is permitted across development or staging environments.
            </p>

            <h3 className="text-xs font-semibold text-[#111827] uppercase tracking-wider">
              3. Encryption & Access Control
            </h3>
            <p>
              All developer API transactions and WebSocket streams utilize TLS 1.3 encryption. Secret tokens and cryptographic signing keys are rotated on scheduled operational cycles.
            </p>
          </div>
        </div>
      ) : (
        <div className="p-6 rounded bg-white border border-[#e5e7eb] space-y-4 text-xs text-[#374151] leading-relaxed shadow-xs">
          <div>
            <h2 className="text-sm font-semibold text-[#111827]">
              Platform Terms and Conditions of Service
            </h2>
            <p className="text-[11px] text-[#6b7280] mt-0.5">
              Standard Commercial License and Service Level Agreement.
            </p>
          </div>

          <div className="space-y-3 pt-2">
            <h3 className="text-xs font-semibold text-[#111827] uppercase tracking-wider">
              1. Scope of Service & Platform Boundaries
            </h3>
            <p>
              The Developer Panel provides diagnostics, DNS verification, and issue triage for operators of Marqwon multi-tenant websites. Access is restricted to designated engineers and platform operators.
            </p>

            <h3 className="text-xs font-semibold text-[#111827] uppercase tracking-wider">
              2. SLA & System Uptime
            </h3>
            <p>
              We commit to a 99.9% target service level across core storefront endpoints and webhook listener pipelines. Critical tickets logged with blocker severity are prioritized for triage.
            </p>

            <h3 className="text-xs font-semibold text-[#111827] uppercase tracking-wider">
              3. Intellectual Property Rights
            </h3>
            <p>
              Custom brand assets, product catalog entries, and proprietary styling rules remain the sole property of the licensee.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
