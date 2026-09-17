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
