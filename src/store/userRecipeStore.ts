
import { create } from 'zustand';
import {
  createJSONStorage,
  persist,
} from 'zustand/middleware';

import type { CreateRecipeInput, Recipe } from '@/types';

import { zustandStorage } from './storage';

interface UserRecipeState {
  recipesByUser: Record<string, Recipe[]>;

  createRecipe: (
    userId: string,
    input: CreateRecipeInput,
  ) => Recipe;

  updateRecipe: (
    userId: string,
    recipeId: string,
    updates: CreateRecipeInput,
  ) => boolean;

  deleteRecipe: (
    userId: string,
    recipeId: string,
  ) => boolean;

  getRecipe: (
    userId: string,
    recipeId: string,
  ) => Recipe | undefined;

  clearUserRecipes: (userId: string) => void;
}

function createRecipeId(): string {
  return `user-recipe-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 9)}`;
}

export const useUserRecipeStore =
  create<UserRecipeState>()(
    persist(
      (set, get) => ({
        recipesByUser: {},

        createRecipe: (userId, input) => {
          const now = new Date().toISOString();

          const recipe: Recipe = {
            ...input,
            id: createRecipeId(),
            createdByUserId: userId,
            createdAt: now,
            updatedAt: now,
          };

          set((state) => ({
            recipesByUser: {
              ...state.recipesByUser,
              [userId]: [
                recipe,
                ...(state.recipesByUser[userId] ?? []),
              ],
            },
          }));

          return recipe;
        },

        updateRecipe: (userId, recipeId, updates) => {
          const recipes = get().recipesByUser[userId] ?? [];

          const existingRecipe = recipes.find(
            (recipe) => recipe.id === recipeId,
          );

          if (
            !existingRecipe ||
            existingRecipe.createdByUserId !== userId
          ) {
            return false;
          }

          set((state) => ({
            recipesByUser: {
              ...state.recipesByUser,
              [userId]: (
                state.recipesByUser[userId] ?? []
              ).map((recipe) =>
                recipe.id === recipeId
                  ? {
                      ...recipe,
                      ...updates,
                      id: recipe.id,
                      createdByUserId: userId,
                      createdAt: recipe.createdAt,
                      updatedAt: new Date().toISOString(),
                    }
                  : recipe,
              ),
            },
          }));

          return true;
        },

        deleteRecipe: (userId, recipeId) => {
          const recipes = get().recipesByUser[userId] ?? [];

          const existingRecipe = recipes.find(
            (recipe) => recipe.id === recipeId,
          );

          if (
            !existingRecipe ||
            existingRecipe.createdByUserId !== userId
          ) {
            return false;
          }

          set((state) => ({
            recipesByUser: {
              ...state.recipesByUser,
              [userId]: (
                state.recipesByUser[userId] ?? []
              ).filter((recipe) => recipe.id !== recipeId),
            },
          }));

          return true;
        },

        getRecipe: (userId, recipeId) =>
          (get().recipesByUser[userId] ?? []).find(
            (recipe) => recipe.id === recipeId,
          ),

        clearUserRecipes: (userId) => {
          set((state) => {
            const updatedRecipes = {
              ...state.recipesByUser,
            };

            delete updatedRecipes[userId];

            return {
              recipesByUser: updatedRecipes,
            };
          });
        },
      }),
      {
        name: 'cooknote-user-recipes',
        storage: createJSONStorage(() => zustandStorage),
      },
    ),
  );
