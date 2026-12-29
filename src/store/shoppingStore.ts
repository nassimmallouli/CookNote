
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Recipe, ShoppingItem } from '@/types';

import { zustandStorage } from './storage';

interface ShoppingState {
  itemsByUser: Record<string, ShoppingItem[]>;

  addRecipeIngredients: (
    userId: string,
    recipe: Recipe,
    servings: number,
  ) => void;

  toggleItem: (userId: string, itemId: string) => void;
  removeItem: (userId: string, itemId: string) => void;
  removeCheckedItems: (userId: string) => void;
  clearShoppingList: (userId: string) => void;
}

function createShoppingItemId(): string {
  return `shopping-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}`;
}

export const useShoppingStore = create<ShoppingState>()(
  persist(
    (set) => ({
      itemsByUser: {},

      addRecipeIngredients: (userId, recipe, servings) => {
        if (!userId) {
          return;
        }

        const safeServings = Math.max(1, Math.min(8, servings));
        const multiplier = safeServings / recipe.servings;

        set((state) => {
          const currentItems = state.itemsByUser[userId] ?? [];
          const updatedItems = [...currentItems];

          for (const ingredient of recipe.ingredients) {
            const quantity =
              Math.round(ingredient.quantity * multiplier * 100) / 100;

            const existingIndex = updatedItems.findIndex(
              (item) =>
                item.recipeId === recipe.id &&
                item.ingredientId === ingredient.id,
            );

            if (existingIndex !== -1) {
              const existingItem = updatedItems[existingIndex];

              if (existingItem) {
                updatedItems[existingIndex] = {
                  ...existingItem,
                  quantity:
                    Math.round(
                      (existingItem.quantity + quantity) * 100,
                    ) / 100,
                  checked: false,
                };
              }
            } else {
              const newItem: ShoppingItem = {
                id: createShoppingItemId(),
                recipeId: recipe.id,
                recipeTitle: recipe.title,
                ingredientId: ingredient.id,
                name: ingredient.name,
                quantity,
                unit: ingredient.unit,
                checked: false,
                createdAt: new Date().toISOString(),
              };

              updatedItems.push(newItem);
            }
          }

          return {
            itemsByUser: {
              ...state.itemsByUser,
              [userId]: updatedItems,
            },
          };
        });
      },

      toggleItem: (userId, itemId) => {
        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: (state.itemsByUser[userId] ?? []).map(
              (item) =>
                item.id === itemId
                  ? { ...item, checked: !item.checked }
                  : item,
            ),
          },
        }));
      },

      removeItem: (userId, itemId) => {
        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: (state.itemsByUser[userId] ?? []).filter(
              (item) => item.id !== itemId,
            ),
          },
        }));
      },

      removeCheckedItems: (userId) => {
        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: (state.itemsByUser[userId] ?? []).filter(
              (item) => !item.checked,
            ),
          },
        }));
      },

      clearShoppingList: (userId) => {
        set((state) => ({
          itemsByUser: {
            ...state.itemsByUser,
            [userId]: [],
          },
        }));
      },
    }),
    {
      name: 'cooknote-shopping-list',
      storage: createJSONStorage(() => zustandStorage),
    },
  ),
);
