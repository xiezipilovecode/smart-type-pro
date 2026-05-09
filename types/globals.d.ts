// Global ambient declarations for the legacy vanilla JS app

// Common runtime globals used across the app
declare const Utils: any;
declare const TypingTrainer: any;
declare const TextImporter: any;
declare const DiverseTextLibrary: any;
declare const EnhancedWordBank: any;
declare const db: any;
declare const StatsManager: any;
declare const ChartRenderer: any;
declare const WordBank: any;
declare const DatabaseCleaner: any;
declare const DatabaseDebugger: any;
declare const Chart: any;

declare global {
  interface Window {
    app?: any;
    DatabaseDebugger?: any;
    DiverseTextLibrary?: any;
    Chart?: any;
    Utils?: any;
    TextImporter?: any;
    webkitAudioContext?: any;
  }

  interface HTMLElement {
    value?: any;
    checked?: any;
    dataset?: any;
    style?: any;
    offsetParent?: any;
    click?: any;
    focus?: any;
  }

  interface Element {
    dataset?: any;
    style?: any;
    classList?: any;
  }

  interface EventTarget {
    value?: any;
    tagName?: any;
    id?: any;
    type?: any;
    dataset?: any;
    style?: any;
    focus?: any;
  }

  // Node globals used in tests
  const __dirname: string;
  const process: any;
}

export {};
