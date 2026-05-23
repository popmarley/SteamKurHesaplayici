import { useSyncExternalStore } from "react";
import type { Language } from "../i18n";

const STORAGE_KEY = "steam-market-try-helper:settings";

export interface Settings {
  alwaysOnTop: boolean;
  clipboardWatcher: boolean;
  language: Language;
  manualRateEnabled: boolean;
  manualRate: number;
  miniMode: boolean;
  marketUrl: string;
}

const DEFAULT_SETTINGS: Settings = {
  alwaysOnTop: false,
  clipboardWatcher: false,
  language: "tr",
  manualRateEnabled: false,
  manualRate: 45.5,
  miniMode: false,
  marketUrl: ""
};

let currentSettings = loadSettings();
const listeners = new Set<() => void>();

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function updateSettings(patch: Partial<Settings>): void {
  currentSettings = {
    ...currentSettings,
    ...patch
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(currentSettings));
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): Settings {
  return currentSettings;
}

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }

    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      language: parsed.language === "en" || parsed.language === "tr" ? parsed.language : DEFAULT_SETTINGS.language,
      manualRate:
        typeof parsed.manualRate === "number" && Number.isFinite(parsed.manualRate)
          ? parsed.manualRate
          : DEFAULT_SETTINGS.manualRate
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}
