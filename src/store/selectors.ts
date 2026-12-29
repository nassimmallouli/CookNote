import { useShallow } from 'zustand/react/shallow';

import { useFavoriteStore } from './favoriteStore';
import { useJournalStore } from './journalStore';
import { useShoppingStore } from './shoppingStore';

import type { ShoppingItem, JournalEntry } from '@/types';

const EMPTY_ITEMS: ShoppingItem[] = [];
const EMPTY_ENTRIES: JournalEntry[] = [];
const EMPTY_FAVORITES: string[] = [];

export function useShoppingSummary(userId: string) {
  return useShoppingStore(
    useShallow((state) => {
      const items =
        state.itemsByUser[userId] ?? EMPTY_ITEMS;

      const checked = items.filter(
        (item) => item.checked,
      ).length;

      return {
        total: items.length,
        checked,
        unchecked: items.length - checked,
      };
    }),
  );
}

export function useFavoriteCount(userId: string) {
  return useFavoriteStore(
    (state) =>
      (
        state.favoritesByUser[userId] ??
        EMPTY_FAVORITES
      ).length,
  );
}

export function useJournalSummary(userId: string) {
  return useJournalStore(
    useShallow((state) => {
      const entries =
        state.entriesByUser[userId] ?? EMPTY_ENTRIES;

      const totalEntries = entries.length;

      const averageRating =
        totalEntries === 0
          ? 0
          : entries.reduce(
              (sum, entry) => sum + entry.rating,
              0,
            ) / totalEntries;

      return {
        totalEntries,
        averageRating: Number(
          averageRating.toFixed(1),
        ),
      };
    }),
  );
}