
import type {
  Category,
  Difficulty,
  Ingredient,
  Recipe,
} from '@/types';

const CATEGORIES: readonly Category[] = [
  'breakfast',
  'lunch',
  'dinner',
  'dessert',
  'snack',
];

const DIFFICULTIES: readonly Difficulty[] = [
  'easy',
  'medium',
  'hard',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' &&
    Number.isFinite(value) &&
    value > 0;
}

function isNonNegativeNumber(value: unknown): value is number {
  return typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= 0;
}

function isCategory(value: unknown): value is Category {
  return CATEGORIES.some((category) => category === value);
}

function isDifficulty(value: unknown): value is Difficulty {
  return DIFFICULTIES.some((difficulty) => difficulty === value);
}

function isIngredient(value: unknown): value is Ingredient {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isString(value.id) &&
    value.id.length > 0 &&
    isString(value.name) &&
    value.name.trim().length > 0 &&
    isPositiveNumber(value.quantity) &&
    isString(value.unit) &&
    value.unit.trim().length > 0
  );
}

export function isRecipe(value: unknown): value is Recipe {
  if (!isRecord(value)) {
    return false;
  }

  const hasValidOptionalFields =
    (value.image === undefined || isString(value.image)) &&
    (value.createdByUserId === undefined ||
      isString(value.createdByUserId)) &&
    (value.createdAt === undefined || isString(value.createdAt)) &&
    (value.updatedAt === undefined || isString(value.updatedAt));

  return (
    isString(value.id) &&
    value.id.trim().length > 0 &&
    isString(value.title) &&
    value.title.trim().length > 0 &&
    isString(value.description) &&
    isCategory(value.category) &&
    isDifficulty(value.difficulty) &&
    isNonNegativeNumber(value.prepTimeMinutes) &&
    isNonNegativeNumber(value.cookTimeMinutes) &&
    isPositiveNumber(value.servings) &&
    Array.isArray(value.ingredients) &&
    value.ingredients.length > 0 &&
    value.ingredients.every(isIngredient) &&
    Array.isArray(value.steps) &&
    value.steps.length > 0 &&
    value.steps.every(
      (step: unknown) => isString(step) && step.trim().length > 0,
    ) &&
    hasValidOptionalFields
  );
}
