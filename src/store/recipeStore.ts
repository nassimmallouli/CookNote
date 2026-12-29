
import { create } from 'zustand';

import type { Category, Recipe } from '@/types';
import {
  recipeRepository,
  RecipeNotFoundError,
} from '@/repositories/recipeRepository';

export type RequestStatus =
  | 'idle'
  | 'loading'
  | 'success'
  | 'error';

interface RecipeState {
  recipes: Recipe[];
  selectedRecipe: Recipe | null;
  recipeOfTheDay: Recipe | null;

  recipesStatus: RequestStatus;
  recipesError: string | null;

  selectedRecipeStatus: RequestStatus;
  selectedRecipeError: string | null;

  recipeOfTheDayStatus: RequestStatus;
  recipeOfTheDayError: string | null;

  loadRecipes: () => Promise<void>;
  loadRecipeById: (id: string) => Promise<void>;
  loadRecipesByCategory: (category: Category) => Promise<void>;
  searchRecipes: (query: string) => Promise<void>;
  loadRandomRecipe: () => Promise<void>;
  clearSelectedRecipe: () => void;
}

// Each request type has its own counter.
// Older requests cannot overwrite newer results.
let recipesRequestId = 0;
let detailRequestId = 0;
let randomRequestId = 0;

export const useRecipeStore = create<RecipeState>()((set) => ({
  recipes: [],
  selectedRecipe: null,
  recipeOfTheDay: null,

  recipesStatus: 'idle',
  recipesError: null,

  selectedRecipeStatus: 'idle',
  selectedRecipeError: null,

  recipeOfTheDayStatus: 'idle',
  recipeOfTheDayError: null,

  loadRecipes: async () => {
    const requestId = ++recipesRequestId;

    set({
      recipesStatus: 'loading',
      recipesError: null,
    });

    try {
      const recipes = await recipeRepository.getAll();

      if (requestId !== recipesRequestId) {
        return;
      }

      set({
        recipes,
        recipesStatus: 'success',
        recipesError: null,
      });
    } catch {
      if (requestId !== recipesRequestId) {
        return;
      }

      set({
        recipesStatus: 'error',
        recipesError: 'Unable to load recipes. Please try again.',
      });
    }
  },

  loadRecipeById: async (id) => {
    const requestId = ++detailRequestId;

    set({
      selectedRecipe: null,
      selectedRecipeStatus: 'loading',
      selectedRecipeError: null,
    });

    try {
      const recipe = await recipeRepository.getById(id);

      if (requestId !== detailRequestId) {
        return;
      }

      set({
        selectedRecipe: recipe,
        selectedRecipeStatus: 'success',
        selectedRecipeError: null,
      });
    } catch (error: unknown) {
      if (requestId !== detailRequestId) {
        return;
      }

      set({
        selectedRecipe: null,
        selectedRecipeStatus: 'error',
        selectedRecipeError:
          error instanceof RecipeNotFoundError
            ? 'This recipe does not exist.'
            : 'Unable to load this recipe. Please try again.',
      });
    }
  },

  loadRecipesByCategory: async (category) => {
    const requestId = ++recipesRequestId;

    set({
      recipesStatus: 'loading',
      recipesError: null,
    });

    try {
      const recipes =
        await recipeRepository.getByCategory(category);

      if (requestId !== recipesRequestId) {
        return;
      }

      set({
        recipes,
        recipesStatus: 'success',
        recipesError: null,
      });
    } catch {
      if (requestId !== recipesRequestId) {
        return;
      }

      set({
        recipesStatus: 'error',
        recipesError: 'Unable to load this category.',
      });
    }
  },

  searchRecipes: async (query) => {
    const requestId = ++recipesRequestId;

    set({
      recipesStatus: 'loading',
      recipesError: null,
    });

    try {
      const recipes = await recipeRepository.search(query);

      if (requestId !== recipesRequestId) {
        return;
      }

      set({
        recipes,
        recipesStatus: 'success',
        recipesError: null,
      });
    } catch {
      if (requestId !== recipesRequestId) {
        return;
      }

      set({
        recipesStatus: 'error',
        recipesError: 'Recipe search failed. Please try again.',
      });
    }
  },

  loadRandomRecipe: async () => {
    const requestId = ++randomRequestId;

    set({
      recipeOfTheDayStatus: 'loading',
      recipeOfTheDayError: null,
    });

    try {
      const recipe = await recipeRepository.getRandom();

      if (requestId !== randomRequestId) {
        return;
      }

      set({
        recipeOfTheDay: recipe,
        recipeOfTheDayStatus: 'success',
        recipeOfTheDayError: null,
      });
    } catch {
      if (requestId !== randomRequestId) {
        return;
      }

      set({
        recipeOfTheDayStatus: 'error',
        recipeOfTheDayError:
          'Unable to load the recipe of the day.',
      });
    }
  },

  clearSelectedRecipe: () => {
    // Invalidate any previous detail request.
    detailRequestId += 1;

    set({
      selectedRecipe: null,
      selectedRecipeStatus: 'idle',
      selectedRecipeError: null,
    });
  },
}));
