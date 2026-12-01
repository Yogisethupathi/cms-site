import React, { useState } from "react";

// Self-contained zero-dependency SVG icons for universal cross-project compatibility
function RefreshIcon({ className = "" }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 16h5v5" />
    </svg>
  );
}

function HomeIcon({ className = "" }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function SignalIcon({ className = "" }) {
  return (
    <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" />
      <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" />
      <circle cx="12" cy="12" r="2" />
      <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" />
      <path d="M19.1 4.9C23 8.8 23 15.1 19.1 19" />
    </svg>
  );
}

const css = `
.n4-offline {
  --accent: #38bdf8;
  --accent-glow: rgba(56, 189, 248, 0.35);
  --k: 1;
  position: fixed;
  inset: 0;
  z-index: 99999;
  overflow: hidden;
  container-type: size;
  display: grid;
  place-items: center;
  background: #000;
  color: #f5f5f7;
  font-family: -apple-system,BlinkMacSystemFont,"SF Pro Display","Inter","Segoe UI",system-ui,sans-serif;
  -webkit-font-smoothing: antialiased;
  text-align: center;
  line-height: 1.4;
  user-select: none;
}

.n4-offline *,.n4-offline *::before,.n4-offline *::after {
  box-sizing: border-box;
}

.n4-offline .n4-copy {
  position: relative;
  z-index: 5;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.6cqmin;
  width: 100%;
  max-width: 680px;
  padding: 0 6cqw;
}

.n4-offline .n4-title {
  margin: 0;
  font-size: clamp(20px, 4.4cqmin, 40px);
  font-weight: 700;
  letter-spacing: -.02em;
  line-height: 1.15;
  text-wrap: balance;
  color: #ffffff;
}

.n4-offline .n4-sub {
  margin: 0;
  max-width: 36em;
  font-size: clamp(13px, 2.3cqmin, 17px);
  color: #a1a1a6;
  text-wrap: balance;
  line-height: 1.5;
}

.n4-offline .n4-tag {
  font: 600 clamp(10px, 1.8cqmin, 12px)/1 ui-monospace,"SF Mono",Menlo,Consolas,monospace;
  letter-spacing: .18em;
  text-transform: uppercase;
  color: var(--accent);
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  padding: 0.4em 0.85em;
  border-radius: 999px;
  background: rgba(56, 189, 248, 0.08);
  border: 1px solid rgba(56, 189, 248, 0.25);
  box-shadow: 0 0 20px -5px var(--accent-glow);
}

.n4-offline .n4-status-pill {
  margin-top: 0.4cqmin;
  display: inline-flex;
  align-items: center;
  gap: 0.55em;
  padding: 0.35em 0.9em;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #d1d5db;
  font-size: clamp(11px, 1.8cqmin, 13px);
  font-weight: 500;
  backdrop-filter: blur(8px);
}

.n4-offline .n4-status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #f59e0b;
  box-shadow: 0 0 10px #f59e0b;
  animation: n4-offline-pulse 1.8s infinite ease-in-out;
}

.n4-offline .n4-status-dot.checking {
  background: #38bdf8;
  box-shadow: 0 0 10px #38bdf8;
}

.n4-offline .n4-actions {
  margin-top: 2cqmin;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 1cqmin;
  width: 100%;
}

.n4-offline .n4-cta-primary {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  padding: 0.8em 1.6em;
  border-radius: 999px;
  background: #f5f5f7;
  color: #000;
  font-size: clamp(12px, 2.1cqmin, 15px);
  font-weight: 600;
  text-decoration: none;
  border: none;
  cursor: pointer;
  transition: transform .3s cubic-bezier(.25,.1,.25,1),box-shadow .3s cubic-bezier(.25,.1,.25,1),background-color .2s;
}

.n4-offline .n4-cta-primary:hover {
  transform: translateY(-2px);
  background: #ffffff;
  box-shadow: 0 12px 32px -10px var(--accent);
}

.n4-offline .n4-cta-primary:active {
  transform: translateY(0);
}

.n4-offline .n4-cta-secondary {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  padding: 0.8em 1.5em;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: #f5f5f7;
  border: 1px solid rgba(255, 255, 255, 0.16);
  font-size: clamp(12px, 2.1cqmin, 15px);
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: transform .3s cubic-bezier(.25,.1,.25,1),background-color .2s,border-color .2s;
  backdrop-filter: blur(10px);
}

.n4-offline .n4-cta-secondary:hover {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.3);
}

.n4-offline .n4-stars,.n4-offline .n4-stars2 {
  position: absolute;
  inset: -4%;
  pointer-events: none;
}

.n4-offline .n4-stars {
  background-image: radial-gradient(1px 1px at 8% 12%,#fff 60%,transparent),radial-gradient(1px 1px at 22% 68%,#fff 60%,transparent),radial-gradient(1.5px 1.5px at 35% 24%,#fff 60%,transparent),radial-gradient(1px 1px at 48% 82%,#fff 60%,transparent),radial-gradient(1px 1px at 57% 9%,#fff 60%,transparent),radial-gradient(1.5px 1.5px at 66% 44%,#fff 60%,transparent),radial-gradient(1px 1px at 74% 72%,#fff 60%,transparent),radial-gradient(16% 18%,#fff 60%,transparent),radial-gradient(1.5px 1.5px at 93% 58%,#fff 60%,transparent),radial-gradient(1px 1px at 14% 42%,#fff 60%,transparent),radial-gradient(1px 1px at 40% 55%,#fff 60%,transparent),radial-gradient(1px 1px at 81% 90%,#fff 60%,transparent),radial-gradient(1px 1px at 4% 88%,#fff 60%,transparent),radial-gradient(1px 1px at 62% 30%,#fff 60%,transparent);
  opacity: .75;
  animation: n4-offline-tw calc(5s / var(--k)) ease-in-out infinite alternate;
}

.n4-offline .n4-stars2 {
  background-image: radial-gradient(2px 2px at 18% 30%,rgba(255,255,255,.9) 50%,transparent),radial-gradient(1.5px 1.5px at 72% 20%,rgba(255,255,255,.8) 50%,transparent),radial-gradient(2px 2px at 30% 85%,rgba(255,255,255,.7) 50%,transparent),radial-gradient(1.5px 1.5px at 88% 70%,rgba(255,255,255,.8) 50%,transparent),radial-gradient(2px 2px at 52% 60%,rgba(255,255,255,.6) 50%,transparent),radial-gradient(1.5px 1.5px at 6% 55%,rgba(255,255,255,.8) 50%,transparent);
  opacity: .55;
  animation: n4-offline-tw calc(7s / var(--k)) ease-in-out infinite alternate-reverse;
}

@keyframes n4-offline-tw {
  from { opacity: .3; }
  to { opacity: .9; }
}

@keyframes n4-offline-pulse {
  0%, 100% { opacity: 0.4; transform: scale(0.9); }
  50% { opacity: 1; transform: scale(1.25); }
}

@keyframes n4-offline-fade {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
}

.n4-offline .n4-ghost {
  position: absolute;
  top: 7%;
  left: 0;
  right: 0;
  margin: 0;
  font-size: clamp(38px, 20cqmin, 160px);
  font-weight: 800;
  letter-spacing: .08em;
  line-height: 1;
  color: transparent;
  -webkit-text-stroke: 1px rgba(255,255,255,.14);
  text-transform: uppercase;
  pointer-events: none;
}

.n4-offline .n4-earth {
  position: absolute;
  left: 50%;
  top: 22%;
  z-index: 1;
  width: 28cqmin;
  aspect-ratio: 1;
  margin-left: -14cqmin;
  overflow: hidden;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 30%,#a8dbff 0,#2f7fe0 30%,#123f8c 62%,#061a3f 100%);
  box-shadow: 0 0 5cqmin color-mix(in srgb,var(--accent) 45%,transparent),0 0 16cqmin color-mix(in srgb,var(--accent) 16%,transparent);
  animation: n4-offline-rise calc(3.2s / var(--k)) cubic-bezier(.16,.84,.3,1) both;
}

.n4-offline .n4-earth::before {
  content: "";
  position: absolute;
  inset: 0 -50%;
  background: radial-gradient(ellipse 9% 5% at 22% 30%,rgba(255,255,255,.85),transparent 70%),radial-gradient(ellipse 14% 3.5% at 48% 20%,rgba(255,255,255,.7),transparent 70%),radial-gradient(ellipse 12% 4% at 66% 58%,rgba(255,255,255,.7),transparent 70%),radial-gradient(ellipse 7% 3% at 36% 76%,rgba(255,255,255,.6),transparent 70%),radial-gradient(ellipse 9% 12% at 30% 45%,#4e8f3a 40%,transparent 72%),radial-gradient(ellipse 6% 9% at 36% 60%,#7a8f3a 35%,transparent 70%),radial-gradient(ellipse 10% 14% at 58% 38%,#3f7d34 40%,transparent 72%),radial-gradient(ellipse 5% 7% at 63% 26%,#8a7a45 30%,transparent 70%),radial-gradient(ellipse 8% 10% at 76% 62%,#4a8a3a 40%,transparent 72%);
  animation: n4-offline-drift calc(40s / var(--k)) linear infinite alternate;
}

.n4-offline .n4-earth::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  box-shadow: inset -7cqmin -4cqmin 7cqmin rgba(0,0,0,.92),inset 1cqmin 1cqmin 3cqmin rgba(255,255,255,.25);
}

.n4-offline .n4-ground {
  position: absolute;
  left: -50%;
  top: 54%;
  z-index: 2;
  width: 200%;
  height: 100%;
  border-radius: 50% 50% 0 0/12% 12% 0 0;
  background: radial-gradient(circle at 30% 10%,rgba(0,0,0,.35) 0 1.2cqmin,transparent 1.5cqmin),radial-gradient(circle at 62% 7%,rgba(0,0,0,.3) 0 2cqmin,transparent 2.4cqmin),radial-gradient(ellipse 4% 1.6% at 45% 18%,rgba(0,0,0,.35),transparent),radial-gradient(ellipse 7% 2.4% at 70% 24%,rgba(0,0,0,.3),transparent),radial-gradient(ellipse 3% 1.2% at 20% 28%,rgba(0,0,0,.35),transparent),linear-gradient(#a1a1a6,#48484a 16%,#1c1c1e 42%,#050505);
  box-shadow: 0 -1px 0 rgba(255,255,255,.4),0 -3cqmin 8cqmin rgba(0,0,0,.6);
}

.n4-offline .n4-copy {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 6cqh;
  margin: 0 auto;
}

.n4-offline .n4-copy > * {
  animation: n4-offline-fade calc(1s / var(--k)) calc(1.2s / var(--k)) cubic-bezier(.2,.7,.2,1) both;
}

@keyframes n4-offline-rise {
  from { transform: translateY(38cqmin); }
}

@keyframes n4-offline-drift {
  to { transform: translateX(25%); }
}

@media (prefers-reduced-motion:reduce) {
  .n4-offline *,.n4-offline *::before,.n4-offline *::after {
    animation: none!important;
    transition: none!important;
  }
}
`;

/**
 * OfflineEarthrise: Platform-Wide Shared Offline Component
 * Designed in harmony with the Apollo 8 NotFoundEarthrise aesthetic.
 *
 * @param {Function} onRetry - Handler called when user clicks 'Try again'
 * @param {Function} onHome - Handler called when user clicks 'Go home'
 * @param {string} homeHref - Target URL for home button (fallback if no onHome)
 * @param {boolean} isChecking - Whether connection test is actively running
 * @param {string} appName - Optional name of current application
 */
export default function OfflineEarthrise({
  onRetry,
  onHome,
  homeHref = "/",
  isChecking = false,
  appName = "CMS Platform",
}) {
  const [internalChecking, setInternalChecking] = useState(false);

  const handleRetryClick = async (e) => {
    e.preventDefault();
    setInternalChecking(true);
    if (onRetry) {
      try {
        await onRetry();
      } finally {
        setTimeout(() => setInternalChecking(false), 500);
      }
    } else if (typeof window !== "undefined") {
      window.location.reload();
    }
  };

  const handleHomeClick = (e) => {
    if (onHome) {
      e.preventDefault();
      onHome();
    } else if (typeof window !== "undefined") {
      e.preventDefault();
      window.location.hash = "";
      window.location.href = homeHref;
    }
  };

  const checkingActive = isChecking || internalChecking;

  return (
    <>
      <style>{css}</style>
      <div>
        <main className="n4-offline" role="alert" aria-live="assertive">
          <div className="n4-stars" aria-hidden="true" />
          <div className="n4-stars2" aria-hidden="true" />
          <p className="n4-ghost" aria-hidden="true">OFFLINE</p>
          <div className="n4-earth" aria-hidden="true" />
          <div className="n4-ground" aria-hidden="true" />
          
          <div className="n4-copy">
            <span className="n4-tag">
              <SignalIcon className="animate-pulse" />
              <span>Network Signal Lost · {appName}</span>
            </span>

            <h1 className="n4-title">You’re offline.</h1>
            
            <p className="n4-sub">
              Your network connection is currently unavailable. Don’t worry — your cached application workspace is safe. We’ll automatically reconnect as soon as signal returns.
            </p>

            <div className="n4-status-pill">
              <span className={`n4-status-dot ${checkingActive ? "checking" : ""}`} />
              <span>{checkingActive ? "Pinging telemetry..." : "Auto-reconnect standby"}</span>
            </div>

            <div className="n4-actions">
              <button
                type="button"
                className="n4-cta-primary"
                onClick={handleRetryClick}
                disabled={checkingActive}
              >
                <RefreshIcon className={checkingActive ? "animate-spin" : ""} />
                <span>{checkingActive ? "Checking..." : "Try again"}</span>
              </button>

              <a
                href={homeHref}
                className="n4-cta-secondary"
                onClick={handleHomeClick}
              >
                <HomeIcon />
                <span>Go home</span>
              </a>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
