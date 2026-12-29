
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { useAuthStore } from '@/store/authStore';
import { useFavoriteStore } from '@/store/favoriteStore';
import { useRecipeStore } from '@/store/recipeStore';
import { useShoppingStore } from '@/store/shoppingStore';
import { useTheme } from '@/theme/useTheme';

import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'RecipeDetails'
>;

const EMPTY_FAVORITES: string[] = [];
export function RecipeDetailsScreen({ route }: Props) {
  const { recipeId } = route.params;
  const { theme } = useTheme();

  const userId = useAuthStore(
    (state) => state.currentUser?.id,
  );

  const recipe = useRecipeStore(
    (state) => state.selectedRecipe,
  );

  const status = useRecipeStore(
    (state) => state.selectedRecipeStatus,
  );

  const error = useRecipeStore(
    (state) => state.selectedRecipeError,
  );

  const loadRecipeById = useRecipeStore(
    (state) => state.loadRecipeById,
  );

  const clearSelectedRecipe = useRecipeStore(
    (state) => state.clearSelectedRecipe,
  );

  const favoriteIds = useFavoriteStore(
    (state) =>
    userId
      ? state.favoritesByUser[userId] ?? EMPTY_FAVORITES
      : EMPTY_FAVORITES,
  );

  const toggleFavorite = useFavoriteStore(
    (state) => state.toggleFavorite,
  );

  const addRecipeIngredients = useShoppingStore(
    (state) => state.addRecipeIngredients,
  );

  const [servings, setServings] = useState(2);

  useEffect(() => {
    clearSelectedRecipe();
    loadRecipeById(recipeId).catch(() => undefined);
  }, [
    recipeId,
    clearSelectedRecipe,
    loadRecipeById,
  ]);

  const isCurrentRecipe = recipe?.id === recipeId;

  useEffect(() => {
    if (isCurrentRecipe && recipe !== null) {
      setServings(recipe.servings);
    }
  }, [isCurrentRecipe, recipe]);

  if (status === 'error') {
    return (
      <View
        style={[
          styles.center,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <AppText color={theme.colors.danger}>
          {error ?? 'Unable to load this recipe.'}
        </AppText>

        <AppButton
          title="Retry"
          onPress={() => {
            loadRecipeById(recipeId).catch(() => undefined);
          }}
        />
      </View>
    );
  }

  if (
    status === 'loading' ||
    !isCurrentRecipe ||
    recipe === null
  ) {
    return (
      <View
        style={[
          styles.center,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
        />

        <AppText color={theme.colors.textSecondary}>
          Loading recipe...
        </AppText>
      </View>
    );
  }

  const currentRecipe = recipe;
  const isFavorite = favoriteIds.includes(currentRecipe.id);

  function formatQuantity(quantity: number): string {
    const scaled =
      (quantity * servings) / currentRecipe.servings;

    return Number(scaled.toFixed(2)).toString();
  }

  function handleAddToShoppingList() {
    if (!userId) {
      Alert.alert(
        'Session expired',
        'Please sign in again to use your shopping list.',
      );
      return;
    }

    addRecipeIngredients(userId, currentRecipe, servings);

    Alert.alert(
      'Shopping list updated',
      'Recipe ingredients have been added to your shopping list.',
    );
  }

  function handleToggleFavorite() {
    if (!userId) {
      Alert.alert(
        'Session expired',
        'Please sign in again to manage your favorites.',
      );
      return;
    }

    toggleFavorite(userId, currentRecipe.id);
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
    >
      <View style={styles.header}>
        <AppText variant="title" weight="bold">
          {currentRecipe.title}
        </AppText>

        <AppText color={theme.colors.textSecondary}>
          {currentRecipe.description}
        </AppText>

        <View style={styles.metadata}>
          <AppText variant="caption">
            Difficulty: {currentRecipe.difficulty}
          </AppText>

          <AppText variant="caption">
            Prep: {currentRecipe.prepTimeMinutes} min
          </AppText>

          <AppText variant="caption">
            Cook: {currentRecipe.cookTimeMinutes} min
          </AppText>
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="bold">
          Servings
        </AppText>

        <View style={styles.servingsRow}>
          <AppButton
            title="−"
            variant="outline"
            disabled={servings <= 1}
            onPress={() => {
              setServings((value) => Math.max(1, value - 1));
            }}
          />

          <AppText variant="subtitle" weight="bold">
            {servings}
          </AppText>

          <AppButton
            title="+"
            variant="outline"
            disabled={servings >= 8}
            onPress={() => {
              setServings((value) => Math.min(8, value + 1));
            }}
          />
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="bold">
          Ingredients
        </AppText>

        {currentRecipe.ingredients.map((ingredient) => (
          <View
            key={ingredient.id}
            style={[
              styles.ingredientRow,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <AppText>{ingredient.name}</AppText>

            <AppText weight="semibold">
              {formatQuantity(ingredient.quantity)} {ingredient.unit}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="bold">
          Preparation
        </AppText>

        {currentRecipe.steps.map((step, index) => (
          <View
            key={`${currentRecipe.id}-step-${index}`}
            style={styles.step}
          >
            <AppText
              weight="bold"
              color={theme.colors.primary}
            >
              Step {index + 1}
            </AppText>

            <AppText>{step}</AppText>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <AppButton
          title={
            isFavorite
              ? 'Remove from Favorites'
              : 'Add to Favorites'
          }
          variant="outline"
          disabled={!userId}
          onPress={handleToggleFavorite}
        />

        <AppButton
          title="Add to Shopping List"
          disabled={!userId}
          onPress={handleAddToShoppingList}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    gap: 24,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  header: {
    gap: 12,
  },
  metadata: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  section: {
    gap: 12,
  },
  servingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  ingredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    borderWidth: 1,
    borderRadius: 10,
    gap: 12,
  },
  step: {
    gap: 6,
    paddingVertical: 10,
  },
  actions: {
    gap: 12,
  },
});
