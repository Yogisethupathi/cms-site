import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, setToken, getToken, USER_KEY } from "../api/http.js";
import { boot, shutdown, onSyncStatus } from "../api/sync.js";
import LoginPage from "./LoginPage.jsx";
import SyncBadge from "./SyncBadge.jsx";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

/**
 * Renders the login screen until there is a valid session, then loads the user's
 * data from the database into localStorage (see api/sync.js) and renders the app.
 */
export default function AuthGate({ children }) {
  const [phase, setPhase] = useState(getToken() ? "loading" : "anon"); // loading | anon | ready | error
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState("idle");
  const [error, setError] = useState("");

  const start = useCallback(async () => {
    setPhase("loading");
    setError("");
    try {
      setUser(await boot());
      setPhase("ready");
    } catch (e) {
      if (e.status === 401 || e.status === 403) {
        await shutdown({ wipe: false });
        setPhase("anon");
        if (e.status === 403) setError(e.message);
      } else {
        setError(e.message || "Could not load your data");
        setPhase("error");
      }
    }
  }, []);

  useEffect(() => {
    if (getToken()) start();
  }, [start]);

  useEffect(() => onSyncStatus((s) => setSyncStatus(s)), []);

  // Token revoked while the app is open (force logout, password change, suspension)
  useEffect(() => {
    const h = async () => {
      await shutdown({ wipe: false });
      setUser(null);
      setPhase("anon");
      setError("Your session ended. Please sign in again.");
    };
    window.addEventListener("marqwon:unauthorized", h);
    return () => window.removeEventListener("marqwon:unauthorized", h);
  }, []);

  const authenticate = useCallback(
    async (mode, form) => {
      const res = await api.post(mode === "register" ? "/auth/register" : "/auth/login", form, { token: null });
      setToken(res.token);
      await start();
    },
    [start]
  );

  const logout = useCallback(async () => {
    await shutdown({ wipe: true });
    setUser(null);
    setPhase("anon");
    if (typeof window !== "undefined") window.location.hash = "";
  }, []);

  const value = useMemo(() => ({ user, logout, syncStatus }), [user, logout, syncStatus]);

  if (phase === "ready")
    return (
      <AuthContext.Provider value={value}>
        {children}
        <SyncBadge />
      </AuthContext.Provider>
    );

  if (phase === "loading")
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 text-sm">
        Loading your workspace…
      </div>
    );

  if (phase === "error")
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-slate-50 p-6 text-center">
        <p className="text-slate-800 font-semibold">Can't reach the server</p>
        <p className="text-slate-500 text-sm max-w-sm">{error}</p>
        <div className="flex gap-2">
          <button onClick={start} className="px-4 py-2 rounded-full bg-blue-600 text-white text-sm font-medium hover:bg-blue-700">
            Try again
          </button>
          <button
            onClick={async () => {
              await shutdown({ wipe: false });
              setPhase("anon");
            }}
            className="px-4 py-2 rounded-full border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-100"
          >
            Sign in again
          </button>
        </div>
      </div>
    );

  return <LoginPage onSubmit={authenticate} initialError={error} />;
}

// Re-exported for convenience
export { USER_KEY };