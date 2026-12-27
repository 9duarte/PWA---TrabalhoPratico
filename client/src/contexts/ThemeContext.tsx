import { createContext, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';

export type Theme = 'light' | 'dark';

interface ThemeValue {
  theme: Theme;
  toggleTheme: () => void;
}

const STORAGE_KEY = 'theme';

export const ThemeContext = createContext<ThemeValue>({ theme: 'light', toggleTheme: () => {} });

/** A escolha guardada; na primeira visita, a preferência do sistema. */
function initialTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme);

  // O Tailwind aplica as variantes "dark:" quando o <html> tem a classe "dark".
  // useLayoutEffect corre antes de o browser pintar, para não piscar o tema errado.
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // useMemo evita criar um valor novo (e renderizar os consumidores) sem o tema mudar
  const value = useMemo(
    () => ({
      theme,
      toggleTheme: () => {
        const next = theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem(STORAGE_KEY, next);
        setTheme(next);
      },
    }),
    [theme],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
