
import recipesData from '../../assets/data/recipes.json';

import type { Category, Recipe } from '@/types';
import { isRecipe } from '@/utils/recipeValidator';

export class RecipeNotFoundError extends Error {
  constructor(id: string) {
    super(`Recipe with ID "${id}" was not found.`);
    this.name = 'RecipeNotFoundError';
  }
}

export class RecipeRepositoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RecipeRepositoryError';
  }
}

let simulateErrors = false;

/**
 * Enables or disables simulated repository failures.
 * The settings store will control this later.
 */
export function setRecipeErrorSimulation(enabled: boolean): void {
  simulateErrors = enabled;
}

/**
 * Validates the bundled JSON before using it.
 */
function loadRecipes(): Recipe[] {
  const rawData: unknown = recipesData;

  if (!Array.isArray(rawData)) {
    throw new RecipeRepositoryError(
      'The recipe dataset must be an array.',
    );
  }

  const validatedRecipes: Recipe[] = [];

  for (const item of rawData as unknown[]) {
    if (!isRecipe(item)) {
      throw new RecipeRepositoryError(
        'The recipe dataset contains invalid recipe data.',
      );
    }

    validatedRecipes.push(item);
  }

  return validatedRecipes;
}

const recipes = loadRecipes();

/**
 * Simulates an asynchronous request.
 * Delay: 300–800 ms.
 * Failure probability: 1/3 when simulation is enabled.
 */
async function simulateRequest(): Promise<void> {
  const delay = 300 + Math.floor(Math.random() * 501);

  await new Promise<void>(resolve => {
    setTimeout(resolve, delay);
  });

  if (simulateErrors && Math.random() < 1 / 3) {
    throw new RecipeRepositoryError(
      'A simulated recipe repository error occurred.',
    );
  }
}

export const recipeRepository = {
  async getAll(): Promise<Recipe[]> {
    await simulateRequest();

    return [...recipes];
  },

  async getById(id: string): Promise<Recipe> {
    await simulateRequest();

    const recipe = recipes.find(item => item.id === id);

    if (!recipe) {
      throw new RecipeNotFoundError(id);
    }

    return recipe;
  },

  async getByCategory(category: Category): Promise<Recipe[]> {
    await simulateRequest();

    return recipes.filter(
      recipe => recipe.category === category,
    );
  },

  async search(text: string): Promise<Recipe[]> {
    await simulateRequest();

    const query = text.trim().toLocaleLowerCase();

    if (query.length === 0) {
      return [...recipes];
    }

    return recipes.filter(recipe => {
      const matchesTitle = recipe.title
        .toLocaleLowerCase()
        .includes(query);

      const matchesDescription = recipe.description
        .toLocaleLowerCase()
        .includes(query);

      const matchesIngredient = recipe.ingredients.some(
        ingredient =>
          ingredient.name.toLocaleLowerCase().includes(query),
      );

      return (
        matchesTitle ||
        matchesDescription ||
        matchesIngredient
      );
    });
  },

  async getRandom(): Promise<Recipe> {
    await simulateRequest();

    if (recipes.length === 0) {
      throw new RecipeRepositoryError(
        'No recipes are available.',
      );
    }

    const randomIndex = Math.floor(
      Math.random() * recipes.length,
    );

    const recipe = recipes[randomIndex];

    if (!recipe) {
      throw new RecipeRepositoryError(
        'Unable to select a random recipe.',
      );
    }

    return recipe;
  },
};
