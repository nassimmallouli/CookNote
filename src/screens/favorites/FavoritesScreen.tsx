
import { useEffect, useMemo } from 'react';
import {
  FlatList,
  StyleSheet,
  View,
} from 'react-native';

import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { RecipeCard } from '@/components/molecules/RecipeCard';

import { useAuthStore } from '@/store/authStore';
import { useFavoriteStore } from '@/store/favoriteStore';
import { useRecipeStore } from '@/store/recipeStore';
import { useUserRecipeStore } from '@/store/userRecipeStore';

import { useTheme } from '@/theme/useTheme';

import type { Recipe } from '@/types';
import type { RootStackParamList } from '@/navigation/types';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

const EMPTY_RECIPES: Recipe[] = [];
const EMPTY_FAVORITES: string[] = [];

export function FavoritesScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<Navigation>();

  const currentUser = useAuthStore(
    (state) => state.currentUser,
  );

  const userId = currentUser?.id ?? '';

  const recipes = useRecipeStore(
    (state) => state.recipes,
  );

  const recipesStatus = useRecipeStore(
    (state) => state.recipesStatus,
  );

  const recipesError = useRecipeStore(
    (state) => state.recipesError,
  );

  const loadRecipes = useRecipeStore(
    (state) => state.loadRecipes,
  );

  const favoriteIds = useFavoriteStore(
    (state) =>
      state.favoritesByUser[userId] ?? EMPTY_FAVORITES,
  );

  const toggleFavorite = useFavoriteStore(
    (state) => state.toggleFavorite,
  );

  const userRecipes = useUserRecipeStore(
    (state) =>
      state.recipesByUser[userId] ?? EMPTY_RECIPES,
  );

  useEffect(() => {
    if (recipes.length === 0) {
      loadRecipes().catch(() => undefined);
    }
  }, [loadRecipes, recipes.length]);

  const favoriteRecipes = useMemo(() => {
    const allRecipes = [...recipes, ...userRecipes];

    return allRecipes.filter((recipe) =>
      favoriteIds.includes(recipe.id),
    );
  }, [recipes, userRecipes, favoriteIds]);

  const openRecipe = (recipe: Recipe) => {
    if (recipe.createdByUserId === userId) {
      navigation.navigate('RecipeForm', {
        recipeId: recipe.id,
      });
      return;
    }

    navigation.navigate('RecipeDetails', {
      recipeId: recipe.id,
    });
  };

  const renderRecipe = ({ item }: { item: Recipe }) => (
    <RecipeCard
      recipe={item}
      onPress={() => openRecipe(item)}
      isFavorite
      onToggleFavorite={() =>
        toggleFavorite(userId, item.id)
      }
    />
  );

  if (!currentUser) {
    return (
      <View
        style={[
          styles.centered,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <AppText variant="title">
          No user session
        </AppText>
      </View>
    );
  }

  if (
    recipesStatus === 'loading' &&
    recipes.length === 0
  ) {
    return (
      <View
        style={[
          styles.centered,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <AppText color={theme.colors.textSecondary}>
          Loading favorite recipes...
        </AppText>
      </View>
    );
  }

  if (
    recipesStatus === 'error' &&
    recipes.length === 0
  ) {
    return (
      <View
        style={[
          styles.centered,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <AppText
          color={theme.colors.danger}
          textAlign="center"
        >
          {recipesError ?? 'Unable to load recipes.'}
        </AppText>

        <AppButton
          title="Retry"
          onPress={() =>
            loadRecipes().catch(() => undefined)
          }
        />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <View style={styles.header}>
        <AppText variant="title">
          My Favorites
        </AppText>

        <AppText color={theme.colors.textSecondary}>
          {favoriteRecipes.length}{' '}
          {favoriteRecipes.length === 1
            ? 'favorite recipe'
            : 'favorite recipes'}
        </AppText>
      </View>

      <FlatList
        data={favoriteRecipes}
        keyExtractor={(item) => item.id}
        renderItem={renderRecipe}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <AppText variant="title">
              No favorites yet
            </AppText>

            <AppText
              color={theme.colors.textSecondary}
              textAlign="center"
            >
              Explore recipes and tap the heart icon
              to save your favorites here.
            </AppText>

            <AppButton
              title="Explore recipes"
              onPress={() =>
                navigation.navigate('Main', {
                  screen: 'Discover',
                })
              }
            />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 16,
  },
  header: {
    gap: 6,
  },
  list: {
    gap: 14,
    paddingBottom: 30,
    flexGrow: 1,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
});
