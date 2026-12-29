
import { createMMKV } from 'react-native-mmkv';
import type { StateStorage } from 'zustand/middleware';

// Instance unique de MMKV pour toute l'application.
export const mmkv = createMMKV({
  id: 'cooknote-storage',
});

// Adapter: Maps MMKV API to Zustand's expected interface.
export const zustandStorage: StateStorage = {
  getItem: (name: string): string | null => {
    return mmkv.getString(name) ?? null;
  },

  setItem: (name: string, value: string): void => {
    mmkv.set(name, value);
  },

  removeItem: (name: string): void => {
    mmkv.remove(name);
  },
};
