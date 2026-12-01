import { useEffect, useState } from "react";
import { getSyncInfo, onSyncStatus, syncNow, fetchServerSummary } from "../api/sync.js";

const COLORS = { idle: "#16a34a", syncing: "#d97706", offline: "#dc2626", error: "#dc2626" };
const LABELS = { idle: "Saved", syncing: "Saving…", offline: "Offline", error: "Sync error" };

const ago = (t) => {
  if (!t) return "not yet";
  const s = Math.round((Date.now() - t) / 1000);
  return s < 5 ? "just now" : s < 60 ? `${s}s ago` : `${Math.round(s / 60)} min ago`;
};

/**
 * Small on-screen indicator that shows whether your changes are reaching the database, with a
 * "Check server" button that lists what the database holds. Click the pill to open it.
 */
export default function SyncBadge() {
  const [info, setInfo] = useState(getSyncInfo());
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [summary, setSummary] = useState(null);
  const [checking, setChecking] = useState(false);
  const [summaryError, setSummaryError] = useState("");
  const [, tick] = useState(0);

  useEffect(() => onSyncStatus((_s, _p, i) => setInfo(i)), []);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 5000);
    return () => clearInterval(t);
  }, []);

  if (hidden) return null;
  const color = COLORS[info.status] || COLORS.idle;

  const check = async () => {
    setChecking(true);
    setSummaryError("");
    try {
      await syncNow();
      setSummary(await fetchServerSummary());
    } catch (e) {
      setSummary(null);
      setSummaryError(e.message || "Could not reach the server");
    }
    setChecking(false);
    setInfo(getSyncInfo());
  };

  return (
    <div style={{ position: "fixed", left: 12, bottom: 12, zIndex: 2147483000, fontFamily: "system-ui, sans-serif" }}>
      {open && (
        <div
          style={{ width: 300, maxHeight: 340, overflow: "auto", marginBottom: 8, background: "#fff", color: "#0f172a", border: "1px solid #e2e8f0", borderRadius: 14, boxShadow: "0 10px 30px rgba(0,0,0,.18)", padding: 12, fontSize: 12 }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <b style={{ fontSize: 13 }}>Database sync</b>
            <span>
              <button onClick={() => setHidden(true)} style={{ border: 0, background: "none", color: "#64748b", cursor: "pointer", marginRight: 8 }}>Hide</button>
              <button onClick={() => setOpen(false)} style={{ border: 0, background: "none", cursor: "pointer", fontSize: 14 }}>×</button>
            </span>
          </div>
          <div>Status: <b style={{ color }}>{LABELS[info.status] || info.status}</b></div>
          <div>Waiting to send: <b>{info.pending}</b> item(s)</div>
          <div>Last saved: <b>{ago(info.lastSyncedAt)}</b></div>
          {info.lastError && (
            <div style={{ marginTop: 6, padding: 6, background: "#fef2f2", color: "#b91c1c", borderRadius: 8, wordBreak: "break-word" }}>
              Last problem: {info.lastError}
            </div>
          )}
          <button
            onClick={check}
            disabled={checking}
            style={{ marginTop: 10, width: "100%", padding: "7px 10px", border: 0, borderRadius: 999, background: "#0f172a", color: "#fff", fontWeight: 600, cursor: "pointer" }}
          >
            {checking ? "Checking…" : "Save now & check server"}
          </button>
          {summaryError && <div style={{ marginTop: 8, color: "#b91c1c" }}>Server check failed: {summaryError}</div>}
          {summary && (
            <div style={{ marginTop: 8 }}>
              <div style={{ color: "#16a34a", fontWeight: 600 }}>Server reached ✓</div>
              <div>Database holds: <b>{summary.totals.sites}</b> sites · <b>{summary.totals.pages}</b> pages · <b>{summary.totals.themes}</b> themes · <b>{summary.totals.trashed}</b> in trash</div>
              <div>Newest change in database: <b>{summary.lastUpdated ? new Date(summary.lastUpdated).toLocaleTimeString() : "none yet"}</b></div>
              <div style={{ marginTop: 6, maxHeight: 130, overflow: "auto" }}>
                {summary.sites.map((s) => (
                  <div key={s.id} style={{ display: "flex", justifyContent: "space-between", gap: 6, borderTop: "1px solid #f1f5f9", padding: "3px 0" }}>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.title}{s.trashed ? " (trash)" : ""}</span>
                    <span style={{ color: "#64748b", whiteSpace: "nowrap" }}>{s.pages} pg · {new Date(s.updatedAt).toLocaleTimeString()}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        title="Click to see if your changes are reaching the database"
        style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 11px", border: "1px solid #e2e8f0", borderRadius: 999, background: "rgba(255,255,255,.96)", color: "#0f172a", fontSize: 12, fontWeight: 600, cursor: "pointer", boxShadow: "0 2px 8px rgba(0,0,0,.12)" }}
      >
        <span style={{ width: 8, height: 8, borderRadius: 99, background: color }} />
        {LABELS[info.status] || "Saved"}
        {info.pending > 0 ? ` (${info.pending})` : ""}
      </button>
    </div>
  );
}