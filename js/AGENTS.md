## js/ — Implementation notes

### File responsibilities

| File | Role |
|------|------|
| `app.js` | App bootstrap: creates `TypingTrainer`, binds navigation, modals, settings, history, stats refresh. Exports `window.app`. |
| `typing.js` | Core typing engine: `TypingTrainer` class. State machine (inactive→active→paused→complete), hidden input capture, IME handling, per-char rendering, WPM/accuracy calculation, result modal. |
| `utils.js` | Shared utilities: `formatTime`, `calculateWPM`/`calculateAccuracy`, `localSet`/`localGet`, `showConfirm` (async modal), `playTypingSound` (Web Audio API), `generateId`, `debounce`/`throttle`. |
| `database-enhanced.js` | IndexedDB wrapper (`TypingDatabase` class). Global `db` instance. Stores: history, texts, dailyStats, settings, achievements. Provides `getRandomText`, `getFilteredHistory`, `addHistory`, `exportData`. |
| `wordbank-enhanced.js` | Curated typing texts organized by mode×difficulty. Namespaced as `EnhancedWordBank` + global alias `WordBank`. Used as fallback when database has no texts. |
| `diverse-text-library.js` | Extended text corpus (literature, tech, news, lifestyle, history, business, nature) for both languages. Feeds into `wordbank-enhanced.js` via `getTextsGroupedByDifficulty()`. |
| `stats-enhanced.js` | Statistics calculation + Chart.js rendering. Aliased as `StatsManager`. All data-fetching functions return Promises — must be awaited. |
| `text-importer.js` | Batch import from `DiverseTextLibrary`/`EnhancedWordBank` into IndexedDB with dedup and progress UI. |
| `text-library-manager.js` | CRUD UI for managing texts in IndexedDB. `TextLibraryManager` class with filtering, pagination, bulk operations. |
| `database-cleaner.js` | Dedup tool with scan/clean/report + modal UI. |
| `database-debugger.js` | Dev diagnostic: logs DB status, store lists, per-mode/per-difficulty text counts. |
| `migration.js` | One-shot migration from localStorage to IndexedDB. |

### Event flow in training

1. Page loads → `TypingTrainer.init()` → `loadNewText()` → `render()` (shows dimmed text)
2. User types any character → `handleKeydown` calls `prepareToStart()` → `focusInput()` → `start()`
3. Each keystroke → hidden input `input` event → `handleInput()` → process chars → `render()` + `updateStats()`
4. All chars typed → `complete()` → if errors exist, rewind to first error; otherwise show result modal
5. Result modal → `saveToHistory()` writes to both IndexedDB (`db.addHistory`) and localStorage (`typingHistory`)
