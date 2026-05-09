# AGENTS.md (generated /init-deep)

**Generated:** 2026-03-12T05:11:00Z
**Mode:** update (existing AGENTS.md edited)
**Repository:** local (no git metadata available in this environment)

## 1) Project overview (short)
SmartType Pro — a Vanilla JavaScript typing trainer. No bundler, no framework; sources served directly from HTML files. Entry pages: `index.html`, `stats.html`, `text-library.html`.

## 2) Quick start (developer)
1. npm install
2. npm run dev    # starts http-server on :3000 (same as npm start)
3. Open http://localhost:3000 or open `index.html` directly in a browser

## 3) Top-level structure (non-obvious items only)
```
./
├── index.html               # main UI (loads js/app.js, js/typing.js)
├── stats.html               # statistics page (loads js/stats-enhanced.js)
├── text-library.html        # text import / management
├── css/
│   └── styles.css
├── js/
│   └── (application logic, see js/AGENTS.md)
└── .trae/                   # tooling/assistant notes (ignored for runtime)
```

## 4) Where to look (fast links)
- App bootstrap: `js/app.js`
- Typing engine: `js/typing.js`
- Shared utilities: `js/utils.js`
- IndexedDB wrapper: `js/database-enhanced.js`
- Word bank / texts: `js/wordbank-enhanced.js`, `js/diverse-text-library.js`

## 5) Conventions (project-specific highlights)
- JavaScript style: 4-space indentation, semicolons required, single quotes preferred.
- Classes use ES6 `class` (e.g., `TypingTrainer`, `App`).
- DOM helpers: prefer `document.querySelector` / `getElementById`; cache DOM references in constructors.
- No bundlers, no transpilation; target modern evergreen browsers.

## 6) Anti-patterns and hard rules
- Do NOT add Webpack/Vite/Parcel or any build tool that changes runtime file layout.
- Keep code plain ES6+, avoid introducing a framework.

## 7) Commands & scripts
```
npm install
npm run dev    # npx http-server -p 3000 -c-1
npm start      # same as dev
```

## 8) Notable runtime details / gotchas
- Multiple HTML entry points — the app is multi-page: each page loads a small set of shared JS files (`utils.js`, `database-enhanced.js`) plus a page-specific script (`app.js`, `text-library-manager.js`, `stats-enhanced.js`).
- `js/app.js` exports `window.app` and bootstraps the UI; `js/typing.js` contains the TypingTrainer class and is the primary logic for training sessions.

## 9) Next recommended AGENTS.md locations
- `./js/` — contains application logic and warrants its own AGENTS.md (generated next as `js/AGENTS.md`).

---
Note: This file was augmented by the automated /init-deep flow. It is intentionally concise — child AGENTS.md files contain implementation-level details.
