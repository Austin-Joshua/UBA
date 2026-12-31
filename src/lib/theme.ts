import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'uba_rit_theme';

export function getStoredTheme(): ThemeMode | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.localStorage.getItem(THEME_STORAGE_KEY);
    return val === 'dark' || val === 'light' ? val : null;
  } catch {
    return null;
  }
}

export function getSystemTheme(): ThemeMode {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function resolveInitialTheme(): ThemeMode {
  return getStoredTheme() ?? getSystemTheme();
}

export function applyThemeToDocument(theme: ThemeMode, withTransition = false): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  if (withTransition) {
    root.style.transition = 'background-color 220ms ease, color 220ms ease';
    window.setTimeout(() => {
      root.style.transition = '';
    }, 260);
  }

  root.setAttribute('data-theme', theme);
  root.style.colorScheme = theme;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme === 'dark' ? '#101D18' : '#F7F5EC');
  }
}

export function persistTheme(theme: ThemeMode): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage restrictions
  }
}

interface ThemeStoreState {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode, options?: { persist?: boolean; animate?: boolean }) => void;
  toggleTheme: () => void;
  syncFromEnvironment: () => void;
}

const initialTheme = resolveInitialTheme();
applyThemeToDocument(initialTheme, false);

export const useThemeStore = create<ThemeStoreState>((set, get) => ({
  theme: initialTheme,
  setTheme: (theme, options) => {
    if (options?.persist ?? true) persistTheme(theme);
    applyThemeToDocument(theme, options?.animate ?? true);
    set({ theme });
  },
  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    persistTheme(next);
    applyThemeToDocument(next, true);
    set({ theme: next });
  },
  syncFromEnvironment: () => {
    const resolved = resolveInitialTheme();
    applyThemeToDocument(resolved, false);
    set({ theme: resolved });
  },
}));

export function useTheme() {
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);
  const toggleTheme = useThemeStore((s) => s.toggleTheme);
  return {
    theme,
    isDark: theme === 'dark',
    setTheme,
    toggleTheme,
  };
}
