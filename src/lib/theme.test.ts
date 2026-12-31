import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  getStoredTheme,
  resolveInitialTheme,
  useThemeStore,
} from './theme';

describe('UBA Forest & Cream Heritage Theme Persistence', () => {
  const store = new Map<string, string>();
  let attrs = new Map<string, string>();
  let classes = new Set<string>();
  let metaThemeColor = '#173F32';

  beforeEach(() => {
    store.clear();
    attrs = new Map<string, string>();
    classes = new Set<string>();
    metaThemeColor = '#173F32';

    const storageMock = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    };

    const windowMock = {
      localStorage: storageMock,
      matchMedia: vi.fn().mockImplementation(() => ({
        matches: false,
        media: '',
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
      setTimeout: globalThis.setTimeout.bind(globalThis),
    };

    const docMock = {
      documentElement: {
        style: { colorScheme: 'light' },
        setAttribute: (k: string, v: string) => attrs.set(k, v),
        getAttribute: (k: string) => attrs.get(k) ?? null,
        classList: {
          add: (c: string) => classes.add(c),
          remove: (c: string) => classes.delete(c),
          contains: (c: string) => classes.has(c),
        },
      },
      querySelector: () => ({
        setAttribute: (_k: string, v: string) => {
          metaThemeColor = v;
        },
      }),
    };

    Object.defineProperty(globalThis, 'localStorage', { value: storageMock, configurable: true });
    Object.defineProperty(globalThis, 'window', { value: windowMock, configurable: true });
    Object.defineProperty(globalThis, 'document', { value: docMock, configurable: true });
  });

  it('defaults to light when no preference is stored and system prefers light', () => {
    expect(getStoredTheme()).toBeNull();
    expect(resolveInitialTheme()).toBe('light');

    applyThemeToDocument('light', false);
    expect(attrs.get('data-theme')).toBe('light');
    expect(classes.has('dark')).toBe(false);
    expect(metaThemeColor).toBe('#F7F5EC');
  });

  it('persists and toggles between light and dark themes cleanly', () => {
    useThemeStore.getState().setTheme('dark', { persist: true, animate: false });
    expect(useThemeStore.getState().theme).toBe('dark');
    expect(store.get(THEME_STORAGE_KEY)).toBe('dark');
    expect(classes.has('dark')).toBe(true);
    expect(metaThemeColor).toBe('#101D18');

    useThemeStore.getState().toggleTheme();
    expect(useThemeStore.getState().theme).toBe('light');
    expect(store.get(THEME_STORAGE_KEY)).toBe('light');
    expect(classes.has('dark')).toBe(false);
    expect(metaThemeColor).toBe('#F7F5EC');
  });
});
