export type ThemeName = "dark" | "light";

export const THEME_STORAGE_KEY = "app-theme";

export type ThemeColors = {
  background: string;
  display: string;
  digit: string;
  digitText: string;
  function: string;
  functionText: string;
  operator: string;
  operatorText: string;
  selected: string;
  selectedText: string;
  toggleTrack: string;
  toggleText: string;
  toggleActive: string;
  toggleActiveText: string;
  statusBar: "light" | "dark";
};

export function withAccent(accent = "#0a84ff"): Record<ThemeName, ThemeColors> {
  return {
    dark: { ...themes.dark, operator: accent, selectedText: accent },
    light: { ...themes.light, operator: accent, selectedText: accent },
  };
}

export const themes: Record<ThemeName, ThemeColors> = {
  dark: {
    background: "#000000",
    display: "#ffffff",
    digit: "#333333",
    digitText: "#ffffff",
    function: "#a5a5a5",
    functionText: "#000000",
    operator: "#0a84ff",
    operatorText: "#ffffff",
    selected: "#ffffff",
    selectedText: "#0a84ff",
    toggleTrack: "#2c2c2e",
    toggleText: "#aeaeb2",
    toggleActive: "#636366",
    toggleActiveText: "#ffffff",
    statusBar: "light",
  },
  light: {
    background: "#f2f2f7",
    display: "#1c1c1e",
    digit: "#ffffff",
    digitText: "#1c1c1e",
    function: "#d1d1d6",
    functionText: "#1c1c1e",
    operator: "#0a84ff",
    operatorText: "#ffffff",
    selected: "#1c1c1e",
    selectedText: "#0a84ff",
    toggleTrack: "#e5e5ea",
    toggleText: "#636366",
    toggleActive: "#ffffff",
    toggleActiveText: "#1c1c1e",
    statusBar: "dark",
  },
};

type ThemeStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export function parseTheme(value: string | null): ThemeName {
  return value === "light" ? "light" : "dark";
}

export function readTheme(storage: ThemeStorage | null, key = THEME_STORAGE_KEY): ThemeName {
  if (!storage) return "dark";
  try {
    return parseTheme(storage.getItem(key));
  } catch {
    return "dark";
  }
}

export function writeTheme(storage: ThemeStorage | null, theme: ThemeName, key = THEME_STORAGE_KEY): void {
  if (!storage) return;
  try {
    storage.setItem(key, theme);
  } catch {
    // Private mode can reject storage writes. The choice still applies for this visit.
  }
}

export function webStorage(): ThemeStorage | null {
  if (typeof localStorage === "undefined") return null;
  return localStorage;
}
