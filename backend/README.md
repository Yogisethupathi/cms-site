# CMS / Sites Builder — Backend API

Node.js + Express + MongoDB (Mongoose). It stores **everything** the frontend uses: accounts & roles, sites (with trash, favourites, custom domains, per-site editor settings), form responses, image uploads, super-admin settings/staff/audit logs, the CMS customer portal, and the Electronics-store CRM (customers, orders, activity).

## Quick start

```bash
cd backend
cp .env.example .env     # fill in MONGO_URI and a long random JWT_SECRET
npm install
npm run dev              # http://localhost:5000   (npm start for production)
npm test                 # end-to-end API tests (uses a throw-away database)
npm run seed             # creates a super-admin (see SEED_* in .env)
npm run seed:cms         # seeds CMS customers, demo sites, and portal data
```

Needs MongoDB 5+: local `mongod`, Docker (`docker run -p 27017:27017 mongo:7`) or Atlas.
The **first account registered becomes `super_admin`**; later sign-ups are `editor` (or custom roles like `customer` and `site_admin`).

## Environment variables

| Variable | Purpose |
|---|---|
| `MONGO_URI` | MongoDB connection string (required) |
| `JWT_SECRET` | ≥ 32 random chars (required). `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CLIENT_ORIGIN` | Allowed frontend origin(s), comma separated |
| `PUBLIC_API_URL` | Public URL of the API, used to build upload URLs (set in production) |
| `TRUST_PROXY` | `1` when behind a proxy/platform (Render, Railway, nginx) |
| `ALLOW_REGISTRATION` | `false` = only admins create accounts (after the first) |
| `MAX_UPLOAD_SIZE_MB`, `JSON_BODY_LIMIT` | Limits (5 / 25mb) |
| `AUTH_RATE_LIMIT`, `API_RATE_LIMIT` | Rate limits per 15 min per IP |

## How the frontend is connected

The frontend still reads/writes `localStorage`, but a sync layer (`frontend/src/api/sync.js`)
makes this API the source of truth underneath it:

1. After login the app downloads the user's data (`GET /api/sync/bootstrap`) into localStorage **before React renders**.
2. Every `localStorage.setItem/removeItem` on an app key is diffed and pushed (`POST /api/sync/changes`, debounced; unsent edits survive reloads/offline).
3. Inline base64 images are uploaded to `/api/uploads` and stored as URLs.

`src/services/syncService.js` holds the key → collection mapping:

| localStorage key | Stored in |
|---|---|
| `sites_clone_recent_sites` / `_trash_sites` | `Site` |
| `sites_clone_<setting>_<siteId>` (fonts, hero positions, cart colours, pages…) | `SiteSetting` |
| `sites_clone_form_responses_<siteId>_<blockId>` | `FormResponse` |
| `electro_store_customers / _orders / _activity_logs` | `ElectroCustomer / ElectroOrder / ElectroActivity` |
| `cms_admin_users` / `cms_admin_audit_logs` | `StaffMember` / `AuditLog` |
| everything else (favourites, settings, logos, carts, template edits) | `UserData` (key/value) |

## API Endpoints Overview

All routes except `/api/public` and `/api/auth/login`, `/api/auth/register`, `/api/auth/forgot-password`, `/api/auth/reset-password` require authentication:

```
Authorization: Bearer <token>
```

- **Auth** `/api/auth` — `POST /register`, `POST /login`, `GET /me`, `PUT /me`, `PUT /password`, `POST /logout-all`, `POST /forgot-password`, `POST /reset-password`
- **Sites** `/api/sites` — `GET /`, `POST /`, `GET /trash`, `GET /:id`, `PUT /:id`, `DELETE /:id`, `PATCH /:id/open`, `PUT /:id/domain`, `POST /:id/restore`, `DELETE /:id/permanent`
- **CMS Portal** `/api/cms` — `GET /stats`, `GET /websites`, `GET /websites/:id`, `POST /websites`, `POST /websites/:id/sync`, `GET /websites/:id/orders`, `GET /websites/:id/enquiries`, `GET /customers`, `GET /audit-logs`
- **Sync** `/api/sync` — `GET /bootstrap`, `POST /changes`
- **Forms** `/api/forms` — `GET /:siteId/:blockId`, `DELETE /:siteId/:blockId/:responseId`
- **Electro CRM** `/api/electro` — customers, orders, activity tracking
- **Uploads** `/api/uploads` — `GET /`, `POST /`, `DELETE /:filename`, public `GET /uploads/:filename`
- **Publish & Domains** `/api/publish` — `GET /subdomain/:name/available`, `POST /:siteId`, `POST /:siteId/unpublish`, `GET /:siteId/status`, `POST /:siteId/verify-domain`
- **Collaborators** `/api/share` — `GET /:siteId`, `POST /:siteId/invite`, `PATCH /:siteId/members/:id`, `DELETE /:siteId/members/:id`, `PUT /:siteId/general-access`
- **Submissions** `/api/submissions` — `GET /:siteId`, `PATCH /:siteId/:id`, `DELETE /:siteId/:id`, `GET /:siteId/export.csv`
- **Orders & Payments** `/api/orders` — site orders, export CSV, Razorpay webhook
- **Versions** `/api/versions` — site snapshots, backup, restore
- **Products & Catalog** `/api/products` — site catalog, inventory, bulk imports
- **Coupons** `/api/coupons` — discount codes, limits, validation
- **Notifications** `/api/notifications` — system alerts, unread counts
- **Analytics** `/api/analytics` — page views, visitors, referrers
- **Public (no auth)** `/api/public` — `GET /sites/by-subdomain/:sub`, `GET /sites/by-domain/:domain`, `GET /sites/:id`, form submissions, public orders, tracking beacon
