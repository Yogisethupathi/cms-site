import React, { useState } from "react";
import {
  Globe,
  CheckCircle2,
  RefreshCw,
  Copy,
  Check,
} from "lucide-react";
import toast from "../utils/toast.js";

export default function CustomDomainView() {
  const [domain, setDomain] = useState("store.productionbrand.com");
  const [isVerifying, setIsVerifying] = useState(false);
  const [copiedKey, setCopiedKey] = useState(null);

  const handleCopy = (text, key) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success("Copied to clipboard");
      setTimeout(() => setCopiedKey(null), 2000);
    }
  };

  const handleVerify = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      toast.success(`DNS for ${domain} verified successfully.`);
    }, 800);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="p-5 rounded bg-white border border-[#e5e7eb] shadow-xs">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#111827]">
              Custom Domain Routing & Apex Mapping
            </h2>
            <p className="text-xs text-[#6b7280] mt-0.5">
              Configure production DNS routing directly to the cluster edge network.
            </p>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#ecfdf5] text-[#059669] border border-[#a7f3d0] text-xs font-mono font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>TLS 1.3 Active</span>
          </div>
        </div>

        <div className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <input
            type="text"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="e.g. store.yourdomain.com"
            className="flex-1 px-3 py-2 text-xs rounded bg-white border border-[#d1d5db] text-[#111827] outline-none focus:border-[#5e6ad2]"
          />
          <button
            type="button"
            disabled={isVerifying}
            onClick={handleVerify}
            className="flex items-center justify-center gap-1.5 px-4 py-2 rounded text-xs font-medium bg-[#111827] hover:bg-[#1f2937] text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isVerifying ? "animate-spin" : ""}`} />
            <span>{isVerifying ? "Verifying..." : "Verify DNS"}</span>
          </button>
        </div>
      </div>

      <div className="p-5 rounded bg-white border border-[#e5e7eb] space-y-4 shadow-xs">
        <div>
          <h3 className="text-xs font-semibold text-[#111827] uppercase tracking-wider">
            DNS Target Specifications
          </h3>
          <p className="text-[11px] text-[#6b7280] mt-0.5">
            Add these DNS records into your Cloudflare, Route53, or domain registrar console.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-[#e5e7eb] rounded overflow-hidden">
            <thead className="bg-[#f9fafb] border-b border-[#e5e7eb] text-[#6b7280]">
              <tr>
                <th className="py-2.5 px-3 font-mono font-medium">Type</th>
                <th className="py-2.5 px-3 font-medium">Host</th>
                <th className="py-2.5 px-3 font-medium">Target Value</th>
                <th className="py-2.5 px-3 font-medium">TTL</th>
                <th className="py-2.5 px-3 font-medium text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb] bg-white">
              <tr>
                <td className="py-2.5 px-3 font-mono text-[#4f46e5] font-semibold">CNAME</td>
                <td className="py-2.5 px-3 font-mono text-[#111827]">store</td>
                <td className="py-2.5 px-3 font-mono text-[#374151] flex items-center justify-between gap-2">
                  <span>cname.marqwon-edge.net</span>
                  <button
                    type="button"
                    onClick={() => handleCopy("cname.marqwon-edge.net", "cname")}
                    className="p-1 text-[#9ca3af] hover:text-[#111827]"
                  >
                    {copiedKey === "cname" ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </td>
                <td className="py-2.5 px-3 text-[#6b7280]">300</td>
                <td className="py-2.5 px-3 text-right">
                  <span className="text-[11px] text-[#059669] font-medium flex items-center justify-end gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Active</span>
                  </span>
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-mono text-[#4f46e5] font-semibold">A</td>
                <td className="py-2.5 px-3 font-mono text-[#111827]">@</td>
                <td className="py-2.5 px-3 font-mono text-[#374151] flex items-center justify-between gap-2">
                  <span>76.76.21.21</span>
                  <button
                    type="button"
                    onClick={() => handleCopy("76.76.21.21", "a")}
                    className="p-1 text-[#9ca3af] hover:text-[#111827]"
                  >
                    {copiedKey === "a" ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </td>
                <td className="py-2.5 px-3 text-[#6b7280]">300</td>
                <td className="py-2.5 px-3 text-right">
                  <span className="text-[11px] text-[#059669] font-medium flex items-center justify-end gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Active</span>
                  </span>
                </td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-mono text-[#4f46e5] font-semibold">TXT</td>
                <td className="py-2.5 px-3 font-mono text-[#111827]">_marqwon-challenge</td>
                <td className="py-2.5 px-3 font-mono text-[#374151] flex items-center justify-between gap-2">
                  <span>challenge=verify-9a8c1f03</span>
                  <button
                    type="button"
                    onClick={() => handleCopy("challenge=verify-9a8c1f03", "txt")}
                    className="p-1 text-[#9ca3af] hover:text-[#111827]"
                  >
                    {copiedKey === "txt" ? <Check className="w-3.5 h-3.5 text-[#059669]" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </td>
                <td className="py-2.5 px-3 text-[#6b7280]">300</td>
                <td className="py-2.5 px-3 text-right">
                  <span className="text-[11px] text-[#059669] font-medium flex items-center justify-end gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Active</span>
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
