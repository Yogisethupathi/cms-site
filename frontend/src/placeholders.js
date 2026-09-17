// Offline-safe SVG placeholder images for all CMS site templates.
// All images are self-contained data URIs — no external network requests needed.

function svg(content) {
  return `data:image/svg+xml,${encodeURIComponent(content.trim())}`;
}

// ─── 1. Luxury Hotel & Resort ─────────────────────────────────────────────────
const HOTEL = {
  hero: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1600" height="600" viewBox="0 0 1600 600">
      <defs>
        <linearGradient id="hotel-hero-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0b132b"/>
          <stop offset="50%" stop-color="#1c2541"/>
          <stop offset="100%" stop-color="#3a506b"/>
        </linearGradient>
        <linearGradient id="gold-accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fbbf24"/>
          <stop offset="100%" stop-color="#d97706"/>
        </linearGradient>
      </defs>
      <rect width="1600" height="600" fill="url(#hotel-hero-grad)"/>
      <circle cx="800" cy="240" r="180" fill="rgba(251, 191, 36, 0.05)"/>
      <circle cx="800" cy="240" r="130" fill="rgba(255, 255, 255, 0.03)"/>
      <text x="800" y="210" font-size="70" text-anchor="middle">🏛️</text>
      <text x="800" y="290" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="800" font-size="42" fill="#ffffff" text-anchor="middle" letter-spacing="2">THE GRAND AZURE</text>
      <text x="800" y="335" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="500" font-size="20" fill="url(#gold-accent)" text-anchor="middle" letter-spacing="4">LUXURY RESORT &amp; OCEAN SPA</text>
      <text x="800" y="380" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="16" fill="rgba(255,255,255,0.6)" text-anchor="middle">Private Villas · Infinity Pools · Michelin-Star Dining</text>
    </svg>
  `),
  thumb: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="420" height="300" viewBox="0 0 420 300">
      <defs>
        <linearGradient id="hotel-thumb-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#0b132b"/>
          <stop offset="100%" stop-color="#1c2541"/>
        </linearGradient>
      </defs>
      <rect width="420" height="300" fill="url(#hotel-thumb-grad)"/>
      <circle cx="210" cy="115" r="50" fill="rgba(251, 191, 36, 0.1)"/>
      <text x="210" y="125" font-size="44" text-anchor="middle">🏨</text>
      <text x="210" y="180" font-family="system-ui, sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">The Grand Azure</text>
      <text x="210" y="206" font-family="system-ui, sans-serif" font-size="12" fill="#fbbf24" text-anchor="middle" font-weight="600" letter-spacing="1">LUXURY HOTEL &amp; RESORT</text>
      <text x="210" y="235" font-family="system-ui, sans-serif" font-size="11" fill="rgba(255,255,255,0.6)" text-anchor="middle">Oceanfront Suites · 5-Star Spa</text>
    </svg>
  `),
  gallery: [
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#0f172a"/><text x="300" y="190" font-size="70" text-anchor="middle">🌊</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Oceanfront Infinity Pool</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#94a3b8" text-anchor="middle">Panoramic Sunset View</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#1e293b"/><text x="300" y="190" font-size="70" text-anchor="middle">🛏️</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Royal Penthouse Suite</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#94a3b8" text-anchor="middle">King Bed with Terrace Balcony</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#1e1b4b"/><text x="300" y="190" font-size="70" text-anchor="middle">🧖‍♀️</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Serenity Wellness Spa</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#94a3b8" text-anchor="middle">Aromatherapy &amp; Thermal Baths</text></svg>`),
  ],
};

// ─── 2. Specialty Cafe & Roastery ─────────────────────────────────────────────
const CAFE = {
  hero: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1600" height="600" viewBox="0 0 1600 600">
      <defs>
        <linearGradient id="cafe-hero-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#2c1810"/>
          <stop offset="50%" stop-color="#4a2c1a"/>
          <stop offset="100%" stop-color="#7c4a2d"/>
        </linearGradient>
      </defs>
      <rect width="1600" height="600" fill="url(#cafe-hero-grad)"/>
      <circle cx="800" cy="240" r="160" fill="rgba(245, 158, 11, 0.06)"/>
      <text x="800" y="210" font-size="70" text-anchor="middle">☕</text>
      <text x="800" y="290" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="800" font-size="42" fill="#fff8ee" text-anchor="middle" letter-spacing="2">LUMINA ARTISAN CAFE</text>
      <text x="800" y="335" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="600" font-size="18" fill="#f59e0b" text-anchor="middle" letter-spacing="3">SPECIALTY MICRO-ROASTERY &amp; BAKERY</text>
      <text x="800" y="380" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="16" fill="rgba(255,248,238,0.7)" text-anchor="middle">Single-Origin Pour Overs · Fresh Sourdough · Cozy Atmosphere</text>
    </svg>
  `),
  thumb: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="420" height="300" viewBox="0 0 420 300">
      <defs>
        <linearGradient id="cafe-thumb-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#2c1810"/>
          <stop offset="100%" stop-color="#543310"/>
        </linearGradient>
      </defs>
      <rect width="420" height="300" fill="url(#cafe-thumb-grad)"/>
      <circle cx="210" cy="115" r="50" fill="rgba(245, 158, 11, 0.1)"/>
      <text x="210" y="125" font-size="44" text-anchor="middle">☕</text>
      <text x="210" y="180" font-family="system-ui, sans-serif" font-weight="bold" font-size="20" fill="#fff8ee" text-anchor="middle">Lumina Cafe</text>
      <text x="210" y="206" font-family="system-ui, sans-serif" font-size="12" fill="#f59e0b" text-anchor="middle" font-weight="600" letter-spacing="1">SPECIALTY COFFEE &amp; BAKES</text>
      <text x="210" y="235" font-family="system-ui, sans-serif" font-size="11" fill="rgba(255,248,238,0.6)" text-anchor="middle">Artisan Roast · Fresh Pastries</text>
    </svg>
  `),
  gallery: [
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#38220f"/><text x="300" y="190" font-size="70" text-anchor="middle">🫘</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#fff8ee" text-anchor="middle">Single-Origin Roast</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#d97706" text-anchor="middle">Ethiopian Yirgacheffe &amp; Colombian Geisha</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#4a2c1a"/><text x="300" y="190" font-size="70" text-anchor="middle">🥐</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#fff8ee" text-anchor="middle">Artisan Croissants</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#d97706" text-anchor="middle">Baked Fresh with French Butter Daily</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#2c1810"/><text x="300" y="190" font-size="70" text-anchor="middle">🍵</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#fff8ee" text-anchor="middle">Ceremonial Matcha</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#d97706" text-anchor="middle">Kyoto Harvest with Oat Milk</text></svg>`),
  ],
};

// ─── 3. Hospital & Medical Health Center ──────────────────────────────────────
const HOSPITAL = {
  hero: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1600" height="600" viewBox="0 0 1600 600">
      <defs>
        <linearGradient id="hosp-hero-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#042f2e"/>
          <stop offset="50%" stop-color="#0f766e"/>
          <stop offset="100%" stop-color="#0284c7"/>
        </linearGradient>
      </defs>
      <rect width="1600" height="600" fill="url(#hosp-hero-grad)"/>
      <circle cx="800" cy="240" r="160" fill="rgba(255, 255, 255, 0.05)"/>
      <text x="800" y="210" font-size="70" text-anchor="middle">🏥</text>
      <text x="800" y="290" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="800" font-size="42" fill="#ffffff" text-anchor="middle" letter-spacing="2">AURACARE HEALTH INSTITUTE</text>
      <text x="800" y="335" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="600" font-size="18" fill="#5eead4" text-anchor="middle" letter-spacing="3">ADVANCED MEDICAL &amp; SURGICAL CARE</text>
      <text x="800" y="380" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="16" fill="rgba(255,255,255,0.75)" text-anchor="middle">24/7 Emergency ICU · Board-Certified Doctors · Precision Diagnostics</text>
    </svg>
  `),
  thumb: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="420" height="300" viewBox="0 0 420 300">
      <defs>
        <linearGradient id="hosp-thumb-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#042f2e"/>
          <stop offset="100%" stop-color="#0f766e"/>
        </linearGradient>
      </defs>
      <rect width="420" height="300" fill="url(#hosp-thumb-grad)"/>
      <circle cx="210" cy="115" r="50" fill="rgba(94, 234, 212, 0.12)"/>
      <text x="210" y="125" font-size="44" text-anchor="middle">🏥</text>
      <text x="210" y="180" font-family="system-ui, sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">AuraCare Hospital</text>
      <text x="210" y="206" font-family="system-ui, sans-serif" font-size="12" fill="#5eead4" text-anchor="middle" font-weight="600" letter-spacing="1">MEDICAL CARE &amp; WELLNESS</text>
      <text x="210" y="235" font-family="system-ui, sans-serif" font-size="11" fill="rgba(255,255,255,0.7)" text-anchor="middle">Specialist Doctors · 24/7 Helpline</text>
    </svg>
  `),
  gallery: [
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#0f766e"/><text x="300" y="190" font-size="70" text-anchor="middle">🩺</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Cardiology &amp; Diagnostics</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#ccfbf1" text-anchor="middle">Advanced Cardiac Care &amp; Monitoring</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#0369a1"/><text x="300" y="190" font-size="70" text-anchor="middle">🔬</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Robotic Surgery Suites</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#e0f2fe" text-anchor="middle">Minimally Invasive High-Precision Operating Rooms</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#042f2e"/><text x="300" y="190" font-size="70" text-anchor="middle">🚑</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">24/7 Emergency Response</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#5eead4" text-anchor="middle">Critical Care Air &amp; Ground Ambulance</text></svg>`),
  ],
};

// ─── 4. SaaS & AI Cloud Tech Startup ──────────────────────────────────────────
const SAAS = {
  hero: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1600" height="600" viewBox="0 0 1600 600">
      <defs>
        <linearGradient id="saas-hero-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#030712"/>
          <stop offset="50%" stop-color="#0c1322"/>
          <stop offset="100%" stop-color="#1e1b4b"/>
        </linearGradient>
        <linearGradient id="cyan-purple-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#22d3ee"/>
          <stop offset="100%" stop-color="#a855f7"/>
        </linearGradient>
      </defs>
      <rect width="1600" height="600" fill="url(#saas-hero-grad)"/>
      <circle cx="800" cy="240" r="170" fill="rgba(34, 211, 238, 0.06)"/>
      <text x="800" y="210" font-size="70" text-anchor="middle">⚡</text>
      <text x="800" y="290" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="900" font-size="44" fill="#ffffff" text-anchor="middle" letter-spacing="1">NEXUS AI CLOUD</text>
      <text x="800" y="335" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="600" font-size="18" fill="url(#cyan-purple-grad)" text-anchor="middle" letter-spacing="3">AUTONOMOUS AGENT ORCHESTRATION</text>
      <text x="800" y="380" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="16" fill="rgba(255,255,255,0.7)" text-anchor="middle">Sub-Millisecond Inference · 99.999% Uptime · Multi-Cloud Clusters</text>
    </svg>
  `),
  thumb: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="420" height="300" viewBox="0 0 420 300">
      <defs>
        <linearGradient id="saas-thumb-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#030712"/>
          <stop offset="100%" stop-color="#0e172a"/>
        </linearGradient>
      </defs>
      <rect width="420" height="300" fill="url(#saas-thumb-grad)"/>
      <circle cx="210" cy="115" r="50" fill="rgba(34, 211, 238, 0.12)"/>
      <text x="210" y="125" font-size="44" text-anchor="middle">⚡</text>
      <text x="210" y="180" font-family="system-ui, sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Nexus AI Cloud</text>
      <text x="210" y="206" font-family="system-ui, sans-serif" font-size="12" fill="#22d3ee" text-anchor="middle" font-weight="600" letter-spacing="1">NEXT-GEN SAAS PLATFORM</text>
      <text x="210" y="235" font-family="system-ui, sans-serif" font-size="11" fill="rgba(255,255,255,0.65)" text-anchor="middle">API Mesh · Real-Time Telemetry</text>
    </svg>
  `),
  gallery: [
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#0c1322"/><text x="300" y="190" font-size="70" text-anchor="middle">📊</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Neural Pipeline Analytics</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#38bdf8" text-anchor="middle">Streaming Metric Visualizer</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#1e1b4b"/><text x="300" y="190" font-size="70" text-anchor="middle">🔒</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">SOC2 Type II Certified</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#c084fc" text-anchor="middle">Zero-Trust Encrypted Storage</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#030712"/><text x="300" y="190" font-size="70" text-anchor="middle">🌐</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Global CDN Edge Network</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#22d3ee" text-anchor="middle">240+ Worldwide PoP Clusters</text></svg>`),
  ],
};

// ─── 5. Minimalist Creative Portfolio & Swiss Studio ──────────────────────────
const PORTFOLIO = {
  hero: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1600" height="600" viewBox="0 0 1600 600">
      <defs>
        <linearGradient id="port-hero-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#18181b"/>
          <stop offset="100%" stop-color="#09090b"/>
        </linearGradient>
      </defs>
      <rect width="1600" height="600" fill="url(#port-hero-grad)"/>
      <circle cx="800" cy="240" r="160" fill="rgba(249, 115, 22, 0.05)"/>
      <text x="800" y="210" font-size="70" text-anchor="middle">✦</text>
      <text x="800" y="290" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="900" font-size="44" fill="#fafafa" text-anchor="middle" letter-spacing="3">STUDIO VELOCE</text>
      <text x="800" y="335" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="600" font-size="18" fill="#f97316" text-anchor="middle" letter-spacing="4">CREATIVE DIRECTION &amp; SPATIAL DIGITAL</text>
      <text x="800" y="380" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="16" fill="rgba(250,250,250,0.65)" text-anchor="middle">Selected Works · Brand Systems · Digital Architecture</text>
    </svg>
  `),
  thumb: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="420" height="300" viewBox="0 0 420 300">
      <rect width="420" height="300" fill="#18181b"/>
      <circle cx="210" cy="115" r="50" fill="rgba(249, 115, 22, 0.12)"/>
      <text x="210" y="125" font-size="44" text-anchor="middle">✦</text>
      <text x="210" y="180" font-family="system-ui, sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Studio Veloce</text>
      <text x="210" y="206" font-family="system-ui, sans-serif" font-size="12" fill="#f97316" text-anchor="middle" font-weight="600" letter-spacing="1">MINIMAL DESIGN AGENCY</text>
      <text x="210" y="235" font-family="system-ui, sans-serif" font-size="11" fill="rgba(255,255,255,0.65)" text-anchor="middle">Swiss Typo · Editorial Layouts</text>
    </svg>
  `),
  gallery: [
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#27272a"/><text x="300" y="190" font-size="70" text-anchor="middle">📐</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Monolith Identity System</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#a1a1aa" text-anchor="middle">Spatial Typography &amp; Motion</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#3f3f46"/><text x="300" y="190" font-size="70" text-anchor="middle">🎨</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Kinetic Poster Series</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#a1a1aa" text-anchor="middle">Exhibited in Basel &amp; Berlin</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#18181b"/><text x="300" y="190" font-size="70" text-anchor="middle">🏛️</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Spatial Experience Pavilion</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#f97316" text-anchor="middle">Architectural Digital Install</text></svg>`),
  ],
};

// ─── 6. High-Performance Gym & Athletic Club ──────────────────────────────────
const FITNESS = {
  hero: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1600" height="600" viewBox="0 0 1600 600">
      <defs>
        <linearGradient id="fit-hero-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#09090b"/>
          <stop offset="50%" stop-color="#18181b"/>
          <stop offset="100%" stop-color="#27272a"/>
        </linearGradient>
      </defs>
      <rect width="1600" height="600" fill="url(#fit-hero-grad)"/>
      <circle cx="800" cy="240" r="160" fill="rgba(190, 242, 100, 0.07)"/>
      <text x="800" y="210" font-size="70" text-anchor="middle">⚡</text>
      <text x="800" y="290" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="900" font-size="44" fill="#ffffff" text-anchor="middle" letter-spacing="2">IRONCORE ATHLETIC</text>
      <text x="800" y="335" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="700" font-size="18" fill="#bef264" text-anchor="middle" letter-spacing="4">ELITE PERFORMANCE TRAINING &amp; RECOVERY</text>
      <text x="800" y="380" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="16" fill="rgba(255,255,255,0.7)" text-anchor="middle">Olympic Lifting · Cryotherapy Suites · Biometric Coaching</text>
    </svg>
  `),
  thumb: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="420" height="300" viewBox="0 0 420 300">
      <rect width="420" height="300" fill="#09090b"/>
      <circle cx="210" cy="115" r="50" fill="rgba(190, 242, 100, 0.15)"/>
      <text x="210" y="125" font-size="44" text-anchor="middle">⚡</text>
      <text x="210" y="180" font-family="system-ui, sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">IronCore Athletic</text>
      <text x="210" y="206" font-family="system-ui, sans-serif" font-size="12" fill="#bef264" text-anchor="middle" font-weight="700" letter-spacing="1">ELITE TRAINING LAB</text>
      <text x="210" y="235" font-family="system-ui, sans-serif" font-size="11" fill="rgba(255,255,255,0.65)" text-anchor="middle">HIIT · Strength · Cryo Spa</text>
    </svg>
  `),
  gallery: [
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#18181b"/><text x="300" y="190" font-size="70" text-anchor="middle">🏋️‍♂️</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Powerlifting Arena</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#bef264" text-anchor="middle">Eleiko Certified Equipment</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#27272a"/><text x="300" y="190" font-size="70" text-anchor="middle">❄️</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Cryotherapy &amp; Ice Plunge</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#a1a1aa" text-anchor="middle">Rapid Muscle Recovery Lab</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#09090b"/><text x="300" y="190" font-size="70" text-anchor="middle">🏃‍♀️</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">HIIT Conditioning Turf</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#bef264" text-anchor="middle">Sprint Track &amp; Sled Pulls</text></svg>`),
  ],
};

// ─── 7. Modern Architecture & Luxury Estates ──────────────────────────────────
const ARCHITECTURE = {
  hero: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1600" height="600" viewBox="0 0 1600 600">
      <defs>
        <linearGradient id="arch-hero-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#292524"/>
          <stop offset="50%" stop-color="#44403c"/>
          <stop offset="100%" stop-color="#57534e"/>
        </linearGradient>
      </defs>
      <rect width="1600" height="600" fill="url(#arch-hero-grad)"/>
      <circle cx="800" cy="240" r="160" fill="rgba(234, 179, 8, 0.05)"/>
      <text x="800" y="210" font-size="70" text-anchor="middle">📐</text>
      <text x="800" y="290" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="800" font-size="42" fill="#fafaf9" text-anchor="middle" letter-spacing="3">ATELIER KROMA</text>
      <text x="800" y="335" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="600" font-size="18" fill="#eab308" text-anchor="middle" letter-spacing="4">SUSTAINABLE ARCHITECTURE &amp; RESIDENCES</text>
      <text x="800" y="380" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="16" fill="rgba(250,250,249,0.7)" text-anchor="middle">Biophilic Pavilions · Minimalist Villas · Urban Masterplanning</text>
    </svg>
  `),
  thumb: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="420" height="300" viewBox="0 0 420 300">
      <rect width="420" height="300" fill="#292524"/>
      <circle cx="210" cy="115" r="50" fill="rgba(234, 179, 8, 0.12)"/>
      <text x="210" y="125" font-size="44" text-anchor="middle">📐</text>
      <text x="210" y="180" font-family="system-ui, sans-serif" font-weight="bold" font-size="20" fill="#fafaf9" text-anchor="middle">Atelier Kroma</text>
      <text x="210" y="206" font-family="system-ui, sans-serif" font-size="12" fill="#eab308" text-anchor="middle" font-weight="600" letter-spacing="1">MODERN ARCHITECTURE</text>
      <text x="210" y="235" font-family="system-ui, sans-serif" font-size="11" fill="rgba(250,250,249,0.65)" text-anchor="middle">Biophilic Design · Custom Villas</text>
    </svg>
  `),
  gallery: [
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#44403c"/><text x="300" y="190" font-size="70" text-anchor="middle">🏡</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#fafaf9" text-anchor="middle">Kyoto Stone Villa</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#eab308" text-anchor="middle">Natural Cedar &amp; Japanese Garden</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#57534e"/><text x="300" y="190" font-size="70" text-anchor="middle">🏙️</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#fafaf9" text-anchor="middle">Nordic Glass Tower</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#d6d3d1" text-anchor="middle">Zero-Emission Passive Architecture</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#292524"/><text x="300" y="190" font-size="70" text-anchor="middle">🌿</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#fafaf9" text-anchor="middle">Hillside Cantilever Pavilion</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#eab308" text-anchor="middle">Panoramic Horizon View</text></svg>`),
  ],
};

// ─── 8. Fashion & Retail Store (E-Commerce) ───────────────────────────────────
const ECOMMERCE = {
  hero: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="1600" height="600" viewBox="0 0 1600 600">
      <defs>
        <linearGradient id="shop-hero-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1a1a2e"/>
          <stop offset="50%" stop-color="#2b2450"/>
          <stop offset="100%" stop-color="#4b3b7a"/>
        </linearGradient>
        <linearGradient id="shop-accent" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#f472b6"/>
          <stop offset="100%" stop-color="#c026d3"/>
        </linearGradient>
      </defs>
      <rect width="1600" height="600" fill="url(#shop-hero-grad)"/>
      <circle cx="800" cy="240" r="180" fill="rgba(244, 114, 182, 0.06)"/>
      <circle cx="800" cy="240" r="130" fill="rgba(255, 255, 255, 0.03)"/>
      <text x="800" y="210" font-size="70" text-anchor="middle">🛍️</text>
      <text x="800" y="290" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="800" font-size="42" fill="#ffffff" text-anchor="middle" letter-spacing="2">VERVE MODERN BOUTIQUE</text>
      <text x="800" y="335" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="600" font-size="18" fill="url(#shop-accent)" text-anchor="middle" letter-spacing="4">CURATED STYLE, DELIVERED TO YOU</text>
      <text x="800" y="380" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-size="16" fill="rgba(255,255,255,0.65)" text-anchor="middle">New Arrivals Weekly · Free Shipping Over $75 · Easy 30-Day Returns</text>
    </svg>
  `),
  thumb: svg(`
    <svg xmlns="http://www.w3.org/2000/svg" width="420" height="300" viewBox="0 0 420 300">
      <defs>
        <linearGradient id="shop-thumb-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1a1a2e"/>
          <stop offset="100%" stop-color="#3b2f66"/>
        </linearGradient>
      </defs>
      <rect width="420" height="300" fill="url(#shop-thumb-grad)"/>
      <circle cx="210" cy="115" r="50" fill="rgba(244, 114, 182, 0.12)"/>
      <text x="210" y="125" font-size="44" text-anchor="middle">🛍️</text>
      <text x="210" y="180" font-family="system-ui, sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Verve Boutique</text>
      <text x="210" y="206" font-family="system-ui, sans-serif" font-size="12" fill="#f472b6" text-anchor="middle" font-weight="600" letter-spacing="1">FASHION &amp; RETAIL STORE</text>
      <text x="210" y="235" font-family="system-ui, sans-serif" font-size="11" fill="rgba(255,255,255,0.6)" text-anchor="middle">Apparel · Accessories · Footwear</text>
    </svg>
  `),
  gallery: [
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#1a1a2e"/><text x="300" y="190" font-size="70" text-anchor="middle">🧥</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">New Season Arrivals</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#f472b6" text-anchor="middle">Fresh Drops Every Friday</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#2b2450"/><text x="300" y="190" font-size="70" text-anchor="middle">👜</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Accessories Edit</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#c4b5fd" text-anchor="middle">Bags, Belts &amp; Everyday Carry</text></svg>`),
    svg(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="#3b2f66"/><text x="300" y="190" font-size="70" text-anchor="middle">👟</text><text x="300" y="260" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff" text-anchor="middle">Footwear Collection</text><text x="300" y="290" font-family="sans-serif" font-size="13" fill="#f472b6" text-anchor="middle">Sustainable Materials, Built to Last</text></svg>`),
  ],
};

export const PLACEHOLDER_IMAGES = {
  hotel: HOTEL,
  cafe: CAFE,
  hospital: HOSPITAL,
  saas: SAAS,
  portfolio: PORTFOLIO,
  fitness: FITNESS,
  architecture: ARCHITECTURE,
  ecommerce: ECOMMERCE,
};