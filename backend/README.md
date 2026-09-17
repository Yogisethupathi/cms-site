# CMS / Sites Builder — Backend API

Node.js + Express + MongoDB backend for the "cms redo" frontend (the Home / Editor /
CanvaEditor React app). It replaces every `localStorage.getItem/setItem("sites_clone_*")`
call in the frontend with a real REST API: user accounts, per-site autosave, trash/restore,
custom domains, and image uploads.

## Stack

- Express 4
- MongoDB + Mongoose 8
- JWT auth (bcrypt-hashed passwords)
- Multer for image uploads (served from `/uploads`)
- helmet, cors, express-rate-limit, morgan, express-validator

## Getting started

```bash
cd backend
cp .env.example .env      # then edit MONGO_URI / JWT_SECRET / CLIENT_ORIGIN
npm install
npm run dev                # nodemon, http://localhost:5000
# or
npm start                  # plain node

npm run seed                # optional: creates demo@example.com / password123
```

You need a MongoDB instance reachable at `MONGO_URI` (local `mongod`, Docker, or
MongoDB Atlas all work — no code changes needed).

## Data model

One `Site` document holds everything the frontend previously spread across many
localStorage keys (`sites_clone_header_data_*`, `sites_clone_hero_data_*`,
`sites_clone_theme_font_*`, `sites_clone_custom_domain_*`, etc). See
`src/models/Site.js` for the full field list — it includes `blocks`, `headerData`,
`heroData`, `heroTitlePos`/`heroSubtitlePos`/etc., font/color settings, `siteBgColor`,
and `customDomain`.

## Auth

All `/api/sites/*` and `/api/uploads` routes require:

```
Authorization: Bearer <token>
```

The token is returned from `/api/auth/register` and `/api/auth/login`.

## API reference

### Auth — `/api/auth`

| Method | Route       | Access  | Body                              | Description               |
|--------|-------------|---------|------------------------------------|----------------------------|
| POST   | `/register` | Public  | `{ name, email, password }`        | Create an account          |
| POST   | `/login`    | Public  | `{ email, password }`              | Log in, returns JWT        |
| GET    | `/me`       | Private | —                                   | Get the current user       |
| PUT    | `/me`       | Private | `{ name?, avatar? }`                | Update profile             |

### Sites — `/api/sites` (all private)

| Method | Route              | Description                                                   |
|--------|--------------------|-----------------------------------------------------------------|
| GET    | `/`                | List the user's non-trashed sites, most recently opened first  |
| POST   | `/`                | Create a new site                                               |
| GET    | `/trash`           | List trashed sites                                               |
| GET    | `/:id`             | Get a single site                                                 |
| PUT    | `/:id`             | Update site fields (autosave target — send only changed fields)  |
| PATCH  | `/:id/open`        | Mark a site as just-opened (bumps it to the top)                 |
| PUT    | `/:id/domain`      | `{ domain }` — connect a custom domain, or `{ domain: "" }` to disconnect |
| DELETE | `/:id`             | Move a site to trash (soft delete)                                |
| POST   | `/:id/restore`     | Restore a site out of trash                                       |
| DELETE | `/:id/permanent`   | Permanently delete a trashed site                                  |

`PUT /:id` accepts a partial body — any subset of: `title, pageTitle, thumb, blocks,
heroColor, heroImage, siteBgColor, themeFont, titleSize, fontWeight, fontStyle,
bodySize, textColor, showHeader, headerData, showHero, heroData, heroTitlePos,
heroSubtitlePos, heroBadgePos, heroButtonsPos, heroSitenamePos, heroSpotlightPos`.
Unknown fields are silently ignored, and `owner`/`isTrashed` can never be overwritten
this way — this is what the frontend's debounced autosave should call.

### Uploads — `/api/uploads` (private)

`POST /` with `multipart/form-data`, field name `image`. Returns:

```json
{ "success": true, "file": { "url": "http://localhost:5000/uploads/169...-abc.png", "filename": "...", "size": 12345, "mimetype": "image/png" } }
```

Use the returned `url` as `heroImage` (or any other image field) when you `PUT /api/sites/:id`.

### Public — `/api/public` (no auth — for rendering a published site by its connected domain)

| Method | Route                          | Description                     |
|--------|--------------------------------|----------------------------------|
| GET    | `/sites/by-domain/:domain`     | Look up a published site by its `customDomain` |

### Health check

`GET /api/health` → `{ success: true, message: "API is healthy", time }`

## Wiring it into the existing frontend

The frontend currently persists everything to `localStorage` (see `Home.jsx` and
`Editor.jsx`). To switch it to this API:

1. On login, store the returned `token` (e.g. in memory + `httpOnly` cookie, or at
   minimum `sessionStorage`) and send it as `Authorization: Bearer <token>` on every
   request.
2. Replace `localStorage.getItem("sites_clone_recent_sites")` with `GET /api/sites`.
3. Replace the various `localStorage.setItem(...)` calls in `Editor.jsx` with a single
   debounced `PUT /api/sites/:id` that sends whichever fields changed — the endpoint
   is designed to accept partial updates so you don't need to refactor the editor's
   internal state shape.
4. Replace the trash logic (`sites_clone_trash_sites`) with `DELETE /api/sites/:id`,
   `GET /api/sites/trash`, `POST /api/sites/:id/restore`, and
   `DELETE /api/sites/:id/permanent`.
5. Replace `ConnectDomainModal`'s `onSaveDomain` with `PUT /api/sites/:id/domain`.
6. For `heroImage` (and any other image field) uploads, `POST` the file to
   `/api/uploads` first, then save the returned URL via `PUT /api/sites/:id`.

## Project structure

```
backend/
├── package.json
├── .env.example
└── src/
    ├── server.js            # entry point
    ├── app.js               # express app, middleware, route mounting
    ├── config/
    │   ├── db.js             # mongoose connection
    │   └── multer.js         # upload storage config
    ├── models/
    │   ├── User.js
    │   └── Site.js
    ├── middleware/
    │   ├── auth.js           # JWT "protect" middleware
    │   └── errorHandler.js
    ├── controllers/
    │   ├── authController.js
    │   ├── siteController.js
    │   └── uploadController.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── siteRoutes.js
    │   ├── uploadRoutes.js
    │   └── publicRoutes.js
    ├── utils/
    │   ├── generateToken.js
    │   └── seed.js           # optional demo data
    └── uploads/               # uploaded images (served at /uploads)
```
