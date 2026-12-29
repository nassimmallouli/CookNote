import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { JournalEntry } from '@/types';

import { zustandStorage } from './storage';

interface JournalState {
  entriesByUser: Record<string, JournalEntry[]>;

  addEntry: (userId: string, entry: JournalEntry) => void;

  updateEntry: (
    userId: string,
    entryId: string,
    updates: Partial<Omit<JournalEntry, 'id'>>,
  ) => void;

  removeEntry: (userId: string, entryId: string) => void;
  clearJournal: (userId: string) => void;
}

export const useJournalStore = create<JournalState>()(
  persist(
    (set) => ({
      entriesByUser: {},

      addEntry: (userId, entry) => {
        set((state) => ({
          entriesByUser: {
            ...state.entriesByUser,
            [userId]: [
              entry,
              ...(state.entriesByUser[userId] ?? []),
            ],
          },
        }));
      },

      updateEntry: (userId, entryId, updates) => {
        set((state) => ({
          entriesByUser: {
            ...state.entriesByUser,
            [userId]: (
              state.entriesByUser[userId] ?? []
            ).map((entry) =>
              entry.id === entryId
                ? { ...entry, ...updates }
                : entry,
            ),
          },
        }));
      },

      removeEntry: (userId, entryId) => {
        set((state) => ({
          entriesByUser: {
            ...state.entriesByUser,
            [userId]: (
              state.entriesByUser[userId] ?? []
            ).filter((entry) => entry.id !== entryId),
          },
        }));
      },

      clearJournal: (userId) => {
        set((state) => ({
          entriesByUser: {
            ...state.entriesByUser,
            [userId]: [],
          },
        }));
      },
    }),
    {
      name: 'cooknote-journal',
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);