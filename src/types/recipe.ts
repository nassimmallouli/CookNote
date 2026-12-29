
export type Difficulty = 'easy' | 'medium' | 'hard';

export type Category =
  | 'breakfast'
  | 'lunch'
  | 'dinner'
  | 'dessert'
  | 'snack';

export interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  category: Category;
  difficulty: Difficulty;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  ingredients: Ingredient[];
  steps: string[];
  image?: string;
  createdByUserId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateRecipeInput = Omit<Recipe, 'id'>;
