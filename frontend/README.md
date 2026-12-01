# Sites Clone

A React + Tailwind CSS recreation of the Google Sites homepage UI (template picker + recent sites).

## Requirements

- Node.js 18+ and npm

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

Then open the URL shown in your terminal (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
npm run preview   # preview the production build locally
```

The production-ready static files will be in the `dist/` folder — you can deploy that folder to any static host (Netlify, Vercel, GitHub Pages, etc.).

## Project structure

```
sites-clone-app/
├── index.html            # HTML entry point
├── package.json          # dependencies & scripts
├── vite.config.js        # Vite build config
├── tailwind.config.js    # Tailwind CSS config
├── postcss.config.js     # PostCSS config (needed by Tailwind)
├── src/
│   ├── main.jsx           # React entry point
│   ├── App.jsx             # Main "Sites" UI component
│   └── index.css           # Tailwind directives + base styles
└── README.md
```

## Notes

- Icons are from [`lucide-react`](https://lucide.dev/).
- This is a frontend-only recreation for visual/learning purposes — it is not affiliated with or built by Google. Search, buttons, and menus are UI-only; clicking **Blank site** adds a demo card to "Recent sites" to show the interaction pattern.

changes 
Summary of Changes
Reverted Site Editor & Site Components Back to Normal:

Reverted all alert(...) calls in CanvaEditor.jsx, 

ToolkitImage.jsx
, 

SiteLogoUploadModal.jsx
, 

TajDiningTemplateBlocks.jsx
, 

SaffronTemplateBlocks.jsx
, and 

PrincessTemplateBlocks.jsx
 to their original native browser alerts.
Removed any window.alert global overrides so that standard alerts remain completely untouched inside the site editor and within site pages.
Kept 

Editor.jsx
 and all editor tools entirely separate and isolated.
Scoped goey-toast Exclusively to Super Admin & Site Management:

Super Admin Panel (

SettingsPage.jsx
):
Upgraded all admin notifications (configuration saves, user invitations & deletions, secret key generation, backup exports/restores, cache purges, session revocations) to use goey-toast (toast.success, toast.error, toast.warning).
Sites Management Dashboard (

Home.jsx
):
Upgraded site operations (renaming, trashing with animated Undo action button, restore, permanent delete, empty trash, favorite toggles) to use goey-toast.


App.jsx
:
Mounted <GooeyToaster position="bottom-right" closeButton richColors /> to host the notifications without interfering with the site editor.