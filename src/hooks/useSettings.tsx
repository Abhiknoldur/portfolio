import { createContext, useContext, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';

export const themes = ['nebula', 'aurora', 'ember'] as const;
export const schemes = ['light', 'dark'] as const;
export type Theme = (typeof themes)[number];
export type Scheme = (typeof schemes)[number];
export type Mode = 'full' | 'calm';

interface Settings {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  scheme: Scheme;
  setScheme: (scheme: Scheme) => void;
  mode: Mode;
  setMode: (mode: Mode) => void;
}

const Context = createContext<Settings | null>(null);

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private browsing: the choice lasts until the page closes.
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const root = document.documentElement;
  const [theme, setTheme] = useState<Theme>(() => themes.find((t) => t === root.dataset.theme) ?? 'nebula');
  const [scheme, setScheme] = useState<Scheme>(root.dataset.scheme === 'dark' ? 'dark' : 'light');
  const [mode, setMode] = useState<Mode>(root.dataset.mode === 'calm' ? 'calm' : 'full');

  // Runs before other effects, so they read the new colours.
  useLayoutEffect(() => {
    root.dataset.theme = theme;
    root.dataset.scheme = scheme;
    root.dataset.mode = mode;
    // The browser's own bar on phones takes the colour of the sky.
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(root).getPropertyValue('--sky-top').trim());
  }, [root, theme, scheme, mode]);

  const value = useMemo<Settings>(
    () => ({
      theme,
      scheme,
      mode,
      setTheme: (next) => {
        save('theme', next);
        setTheme(next);
      },
      setScheme: (next) => {
        save('scheme', next);
        setScheme(next);
      },
      setMode: (next) => {
        save('mode', next);
        setMode(next);
      },
    }),
    [theme, scheme, mode],
  );
  return <Context value={value}>{children}</Context>;
}

export function useSettings() {
  const value = useContext(Context);
  if (!value) throw new Error('useSettings needs SettingsProvider');
  return value;
}
