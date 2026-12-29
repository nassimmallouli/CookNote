import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { zustandStorage } from './storage';

interface FavoriteState {
  favoritesByUser: Record<string, string[]>;

  addFavorite: (userId: string, recipeId: string) => void;
  removeFavorite: (userId: string, recipeId: string) => void;
  toggleFavorite: (userId: string, recipeId: string) => void;
  isFavorite: (userId: string, recipeId: string) => boolean;
  clearFavorites: (userId: string) => void;
}

export const useFavoriteStore = create<FavoriteState>()(
  persist(
    (set, get) => ({
      favoritesByUser: {},

      addFavorite: (userId, recipeId) => {
        set((state) => {
          const currentFavorites =
            state.favoritesByUser[userId] ?? [];

          if (currentFavorites.includes(recipeId)) {
            return state;
          }

          return {
            favoritesByUser: {
              ...state.favoritesByUser,
              [userId]: [...currentFavorites, recipeId],
            },
          };
        });
      },

      removeFavorite: (userId, recipeId) => {
        set((state) => ({
          favoritesByUser: {
            ...state.favoritesByUser,
            [userId]: (
              state.favoritesByUser[userId] ?? []
            ).filter((id) => id !== recipeId),
          },
        }));
      },

      toggleFavorite: (userId, recipeId) => {
        const currentFavorites =
          get().favoritesByUser[userId] ?? [];

        if (currentFavorites.includes(recipeId)) {
          get().removeFavorite(userId, recipeId);
        } else {
          get().addFavorite(userId, recipeId);
        }
      },

      isFavorite: (userId, recipeId) =>
        (get().favoritesByUser[userId] ?? []).includes(recipeId),

      clearFavorites: (userId) => {
        set((state) => ({
          favoritesByUser: {
            ...state.favoritesByUser,
            [userId]: [],
          },
        }));
      },
    }),
    {
      name: 'cooknote-favorites',
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);