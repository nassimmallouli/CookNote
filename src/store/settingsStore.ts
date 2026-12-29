import { create } from 'zustand';
import {
  createJSONStorage,
  persist,
} from 'zustand/middleware';

import {
  setRecipeErrorSimulation,
} from '@/repositories/recipeRepository';

import { zustandStorage } from './storage';

export type ThemeMode = 'light' | 'dark';

interface SettingsState {
  theme: ThemeMode;
  simulateErrors: boolean;
  hasHydrated: boolean;

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setSimulateErrors: (enabled: boolean) => void;
  setHasHydrated: (value: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      simulateErrors: false,
      hasHydrated: false,

      setTheme: (theme) => {
        set({ theme });
      },

      toggleTheme: () => {
        set({
          theme:
            get().theme === 'light' ? 'dark' : 'light',
        });
      },

      setSimulateErrors: (enabled) => {
        set({ simulateErrors: enabled });
        setRecipeErrorSimulation(enabled);
      },

      setHasHydrated: (value) => {
        set({ hasHydrated: value });
      },
    }),
    {
      name: 'cooknote-settings',
      storage: createJSONStorage(() => zustandStorage),

      partialize: (state) => ({
        theme: state.theme,
        simulateErrors: state.simulateErrors,
      }),

      onRehydrateStorage: () => (state) => {
        if (state) {
          setRecipeErrorSimulation(
            state.simulateErrors,
          );

          state.setHasHydrated(true);
        }
      },
    },
  ),
);