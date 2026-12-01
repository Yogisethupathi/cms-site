import React, { useState } from "react";
import { FileText, Search, ShieldCheck, CheckCircle2, AlertTriangle, RefreshCw } from "lucide-react";
import { getStoredAuditLogs } from "../utils/cmsTrackerData";

export default function CMSAuditLogsView({ darkMode = false }) {
  const [logs, setLogs] = useState(() => getStoredAuditLogs());
  const [searchTerm, setSearchTerm] = useState("");

  const filteredLogs = logs.filter(
    (l) =>
      l.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.target.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.details.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1
            className={`text-2xl font-black tracking-tight ${
              darkMode ? "text-white" : "text-slate-900"
            }`}
          >
            Audit Logs & Integration Telemetry
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Immutable chronological record of administrative actions, connection status and data syncs
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search audit trail..."
            className={`w-full pl-9 pr-3 py-2 text-xs rounded-xl border outline-none ${
              darkMode
                ? "bg-slate-800 border-slate-700 text-white"
                : "bg-white border-slate-200 text-slate-800"
            }`}
          />
        </div>
      </div>

      <div
        className={`rounded-2xl border overflow-hidden ${
          darkMode
            ? "bg-[#0F1E33] border-slate-800 text-slate-200"
            : "bg-white border-slate-200/90 text-slate-800 shadow-xs"
        }`}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr
                className={`border-b text-[10px] font-bold uppercase tracking-wider ${
                  darkMode
                    ? "bg-[#0B1728] border-slate-800 text-slate-400"
                    : "bg-slate-50 border-slate-200 text-slate-500"
                }`}
              >
                <th className="py-3 px-4">Event Action</th>
                <th className="py-3 px-4">Target Entity</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {filteredLogs.map((log) => (
                <tr
                  key={log.id}
                  className="hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 px-4 font-mono font-bold text-blue-600 dark:text-blue-400">
                    {log.action}
                  </td>
                  <td className="py-3.5 px-4 font-bold">{log.target}</td>
                  <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                    {log.actor}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        log.status === "success"
                          ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                          : "bg-amber-50 text-amber-600 border border-amber-200"
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 text-[11px]">
                    {log.timestamp}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                    {log.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
