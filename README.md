# CMS Remaster — Multi-Application Architecture

A comprehensive full-stack platform consisting of three physically separate, independently runnable React + Vite applications, shared utility/component libraries, and a Node.js REST API backend.

---

## 1. Project Directory Structure

```
cms-remaster-fixed/
├── package.json               # Monorepo root scripts (dev:*, build:*, dev)
├── dev-all.js                 # Concurrent dev runner for all 3 apps
│
├── frontend/                  # ⭐ 1. Storefront, Visual Editor & Canva Suite (Port 5173)
│   ├── package.json           # Dependencies: React 18, Lucide, Tailwind, Phosphor
│   ├── vite.config.js         # Port 5173, strictPort: true, @ and @shared aliases
│   ├── index.html             # Entry HTML ("Marqwon Sites")
│   └── src/
│       ├── main.jsx           # Independent React root entry point
│       ├── App.jsx            # Main app shell & router
│       ├── Home.jsx           # Template showcase & recent sites dashboard
│       ├── Editor.jsx         # Visual drag-and-drop website editor
│       ├── CanvaEditor.jsx    # Canvas & flyer design editor
│       ├── components/        # Block components & modals
│       └── utils/             # State stores & client utilities
│
├── admin/                     # ⭐ 2. Dedicated Admin Panel (Port 5174)
│   ├── package.json           # Own dependencies & scripts (Port 5174)
│   ├── vite.config.js         # Port 5174, strictPort: true, @ and @shared aliases
│   ├── index.html             # Independent HTML entry point ("Admin Panel")
│   ├── postcss.config.js      # PostCSS config
│   ├── tailwind.config.js     # Tailwind scanning admin + shared modules
│   └── src/
│       ├── main.jsx           # Independent React root entry point
│       ├── index.css          # Tailwind directives & styles
│       ├── App.jsx            # Standalone CMS Tracker (Orders, CRM, Products, Sites)
│       ├── components/        # 18 CMS Tracker views, modals & dashboards
│       └── utils/             # Data stores, electroStoreAdminData, storeAdminAuth
│
├── superadmin/                # ⭐ 3. Dedicated Super Admin Command Console (Port 5175)
│   ├── package.json           # Own dependencies & scripts (Port 5175)
│   ├── vite.config.js         # Port 5175, strictPort: true, @ and @shared aliases
│   ├── index.html             # Independent HTML entry point ("Super Admin Command Console")
│   ├── postcss.config.js      # PostCSS config
│   ├── tailwind.config.js     # Tailwind scanning superadmin + shared modules
│   └── src/
│       ├── main.jsx           # Independent React root entry point
│       ├── index.css          # Tailwind directives & styles
│       ├── App.jsx            # Standalone Super Admin (Security, RBAC, Site Toggles, Backups)
│       ├── components/        # AdminPortal, SettingsPage, SiteAvailabilityPage, etc.
│       └── utils/             # adminAuth, toast, electroStoreAdminData
│
├── shared/                    # 📦 Shared Code (Common utilities and components)
│   ├── components/            # ErrorBoundary, LazyLoader, BootstrapTooltip
│   └── utils/                 # adminAuth, toast, useOnlineStatus
│
└── backend/                   # ⚙️ 4. Express + MongoDB REST API (Port 5000)
    ├── package.json
    ├── server.js
    └── ...
```

---

## 2. Applications & Port Reference

| Application | Directory | Port | Primary Responsibilities |
|---|---|---|---|
| **Main Frontend** | [`frontend/`](file:///c:/Users/Windows/Downloads/cms-remaster-fixed%20(1)/cms-remaster-fixed/frontend) | `http://localhost:5173` | Public storefronts, clone site templates (Swagath, Princess, Taj), visual drag-and-drop page builder, and Canva flyer editor. |
| **Admin Panel** | [`admin/`](file:///c:/Users/Windows/Downloads/cms-remaster-fixed%20(1)/cms-remaster-fixed/admin) | `http://localhost:5174` | Centralized multi-website registry, order pipeline, customer CRM, storage quota, and global enquiries. |
| **Super Admin** | [`superadmin/`](file:///c:/Users/Windows/Downloads/cms-remaster-fixed%20(1)/cms-remaster-fixed/superadmin) | `http://localhost:5175` | Root governance, master kill-switches, live site availability toggles, user RBAC permissions matrix, security telemetry, audit logs, and JSON backup/restore. |
| **Backend API** | [`backend/`](file:///c:/Users/Windows/Downloads/cms-remaster-fixed%20(1)/cms-remaster-fixed/backend) | `http://localhost:5000` | Node.js / Express REST API with MongoDB for authentication, sites persistence, uploads, and custom domains. |

---

## 3. Quick Start & Development

### Start All 3 Applications Concurrently:

```powershell
npm run dev
```
Starts `frontend` (5173), `admin` (5174), and `superadmin` (5175) simultaneously in a single terminal with colored process prefixes.

### Start Individual Applications:

```powershell
# 1. Main Frontend (Port 5173)
npm run dev:frontend

# 2. Admin Panel (Port 5174)
npm run dev:admin

# 3. Super Admin Console (Port 5175)
npm run dev:superadmin
```

### Or Run Directly from Each Directory:

```powershell
# Frontend
cd frontend
npm run dev

# Admin Panel
cd admin
npm run dev

# Super Admin
cd superadmin
npm run dev

# Backend API
cd backend
npm run dev
```

---

## 4. Production Build Verification

To verify and build each application independently for production:

```powershell
# Build Admin Panel
npm run build:admin

# Build Super Admin Console
npm run build:superadmin

# Build Main Storefront
npm run build:frontend

# Build All 3 Applications
npm run build
```

### Verified Build Statistics:
- **`superadmin/`**: `✓ 1922 modules transformed` | `dist/` generated | `✓ built in 47.26s` (Exit code 0)
- **`admin/`**: `✓ 1934 modules transformed` | `dist/` generated | `✓ built in 23.02s` (Exit code 0)
- **`frontend/`**: `✓ 2084 modules transformed` | `dist/` generated | `✓ built in 1m 20s` (Exit code 0)

---

## 5. Cross-Application Navigation & Integration

Each application includes navigation links to allow seamless movement between apps:

- **Inside Frontend (`:5173`)**:
  - Clicking Admin shortcuts or settings redirects to `http://localhost:5174/#...` or `http://localhost:5175/#...`
- **Inside Admin Panel (`:5174`)**:
  - Header button **"Super Admin (Port 5175)"** opens the platform command center.
  - Header button **"Main Website (Port 5173)"** returns to the public storefront.
- **Inside Super Admin (`:5175`)**:
  - Header button **"Admin Panel (Port 5174)"** opens store operations & order tracking.
  - Header button **"Main Website (Port 5173)"** returns to the public storefront.
- **Shared Authentication**:
  - Authentication sessions and administrative permissions are preserved via `adminAuth` across all three applications in `localStorage`.
