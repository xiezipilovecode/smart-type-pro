# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

SmartType Pro — a vanilla JavaScript typing trainer for Chinese and English. No bundler, no framework; static files served directly. Three entry pages: `index.html` (training), `stats.html` (statistics), `text-library.html` (text management).

## Commands

```bash
npm install              # install dev dependencies (http-server, playwright, typescript)
npm run dev              # start http-server on :3000 with no-cache (-c-1)
npm start                # same as dev
node scripts/syntax_check.js   # check JS syntax across all source files
npx tsc --noEmit               # TypeScript type check (checkJs:false, so JS is not checked)
node tests/e2e.test.js         # Playwright E2E test (auto-starts server on :3001)
```

## Multi-page architecture and script loading

Each HTML page loads its own set of scripts in a specific order:

| Page | Scripts loaded (in order) |
|------|--------------------------|
| `index.html` | `utils.js` → `database-enhanced.js` → `wordbank-enhanced.js` → `database-debugger.js` → `typing.js` → `stats-enhanced.js` → `app.js` |
| `stats.html` | `utils.js` → `database-enhanced.js` → `stats-enhanced.js` + Chart.js CDN |
| `text-library.html` | `utils.js` → `database-enhanced.js` → `database-cleaner.js` → `text-importer.js` → `text-library-manager.js` |

Scripts use global namespace — classes and objects (`App`, `TypingTrainer`, `Utils`, `db`, `StatsManager`, `WordBank`) are set on `window`. No ES modules or import/export.

## Persistence: dual storage

Two storage backends coexist:

- **IndexedDB** (`database-enhanced.js`) — primary. Stores texts, history, dailyStats, settings, achievements. Global `db` instance (class `TypingDatabase`) initialized asynchronously via `db.init()`.
- **localStorage** (`utils.js` `localSet`/`localGet`) — fallback/legacy. Training records (`typingHistory`) and user prefs (`lastMode`, `lastDifficulty`, `fontSize`, etc.). Keys are prefixed `smarttype_`.

Settings are saved to **both** storages independently, which can cause inconsistency. When reading settings, prefer the localStorage path (used by `TypingTrainer.loadSettings()`).

## Typing engine core flow

`TypingTrainer` (`js/typing.js`) is the core class. Key design decisions:

1. **Hidden input mechanism**: A transparent `<input>` (`#hidden-input`) is created and focused to capture keystrokes. Native keyboard events (IME composition) are intercepted via `compositionstart`/`compositionend` → `handleInput`. The `handleKeydown` on `document` only handles control keys (Escape, Tab); actual text input flows through the hidden input.

2. **Batch input processing**: `handleInput` processes all pending characters in a loop, distributing timestamps across a spread window for batch IME input. Single-character input also goes through this path — a minor performance waste.

3. **Error correction on complete**: When a session finishes with errors, the cursor rewinds to the first error position instead of accepting the result. Users must fix all errors to complete.

4. **Timer**: Updates stats every 100ms via `setInterval`. Uses `totalPausedTime` tracking for pause/resume accuracy.

5. **WPM calculation** (`utils.js`): Chinese mode counts each character as 1 word; English mode divides by 5. `getEffectiveWpmTime` in `typing.js` applies per-char floors (`0.12` for Chinese, `0.08` for English) to prevent inflated speeds from rapid initial bursts.

## IndexedDB async patterns — CRITICAL

All IndexedDB operations are asynchronous. In `stats-enhanced.js`, functions like `getFilteredHistory`, `getHistory`, `calculateOverview`, `getWpmTrend`, `getAccuracyTrend`, `exportData` return **Promises**. Callers MUST `await` them. Synchronous callers will receive empty arrays/objects in the return value before the transaction completes.

## CSS notes

Dark glassmorphism theme defined via CSS custom properties in `:root`. Key patterns:
- `.glass-panel` — standard card with backdrop-blur, translucent borders, gradient background
- `.char-*` classes — per-character rendering states (`char-correct`, `char-error`, `char-cursor`, `char-pending`, `char-missed`)
- Interactive elements use `var(--accent-primary)` (#00ff9d neon green) for active/hover states
- Reduced motion support via `@media (prefers-reduced-motion: reduce)`

## Anti-patterns to avoid

- Do NOT add bundlers (Webpack, Vite, Parcel) or frameworks. The project is deliberately zero-build.
- Do NOT switch to ES modules — scripts rely on global namespace sharing.
- Do NOT remove localStorage in favor of IndexedDB-only — both are used and some code paths read directly from localStorage.
- When adding async IndexedDB reads, ensure callers `await` the result.
