
import {
  createContext,
  useMemo,
  type ReactNode,
} from 'react';

import { useSettingsStore } from '@/store/settingsStore';
import { themes } from './index';
import type { AppTheme, ThemeMode } from './index';

interface ThemeContextValue {
  mode: ThemeMode;
  theme: AppTheme;
  setMode: (mode: ThemeMode) => void;
}

export const ThemeContext =
  createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({
  children,
}: ThemeProviderProps) {
  const mode = useSettingsStore((state) => state.theme);
  const setTheme = useSettingsStore((state) => state.setTheme);

  const value = useMemo(
    () => ({
      mode,
      theme: themes[mode],
      setMode: setTheme,
    }),
    [mode, setTheme],
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}
