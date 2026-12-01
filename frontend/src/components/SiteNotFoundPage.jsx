import React from "react";
import { Globe, AlertTriangle, Plus } from "lucide-react";

/**
 * SiteNotFoundPage - Clean, Professional 404 for Unregistered / Unpublished Subdomains
 * 
 * Implements:
 * - Clear explanation: Subdomain does not exist or has been unpublished
 * - Actionable recovery options (Return to platform, Create website)
 * - Anti-AI slop: Clean, high-contrast typography, restrained styling
 */
export default function SiteNotFoundPage({ subdomain, onReturnHome }) {
  return (
    <div className="min-h-screen w-full bg-[#0a0f1d] text-white flex flex-col justify-between selection:bg-blue-500 selection:text-white font-sans">
      {/* Top minimal brand header */}
      <header className="h-16 px-6 sm:px-12 flex items-center justify-between border-b border-white/10 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-black text-white text-xs shadow-md">
            M
          </div>
          <span className="font-bold tracking-tight text-sm text-slate-200">
            MarqWon <span className="text-blue-400 font-mono text-xs">CMS</span>
          </span>
        </div>

        <a
          href="/"
          className="text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          Platform Directory
        </a>
      </header>

      {/* Main 404 Content */}
      <main className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-xl text-center space-y-6">
          <div className="relative mx-auto w-20 h-20">
            <div className="w-20 h-20 rounded-3xl bg-slate-900 border border-white/15 flex items-center justify-center text-blue-400 shadow-2xl">
              <Globe className="w-10 h-10 animate-pulse" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-rose-500/90 text-white flex items-center justify-center border-2 border-[#0a0f1d] shadow-sm">
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
          </div>

          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-mono font-bold bg-white/5 border border-white/10 text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
              <span>404 &bull; ADDRESS UNRESOLVED</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Website Not Found
            </h1>

            <p className="text-sm sm:text-base text-slate-400 max-w-md mx-auto leading-relaxed">
              No active website is currently published at subdomain{" "}
              <span className="font-mono font-bold text-blue-300 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-800/60">
                {subdomain || "unknown"}
              </span>.
            </p>

            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              This address may have been unpublished by its owner, or the project might still be a private draft.
            </p>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="/"
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer active:scale-98"
            >
              <Plus className="w-4 h-4" />
              <span>Create Your Own Website</span>
            </a>
          </div>
        </div>
      </main>

      {/* Footer minimal info */}
      <footer className="h-14 px-6 sm:px-12 flex items-center justify-between border-t border-white/5 text-[11px] text-slate-500">
        <span>MarqWon Subdomain Publishing Engine</span>
        <span>Status: Healthy &bull; TLS Edge Gateway</span>
      </footer>
    </div>
  );
}

