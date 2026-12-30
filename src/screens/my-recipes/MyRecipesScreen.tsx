
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { RecipeCard } from '@/components/molecules/RecipeCard';

import { deleteStoredPhoto } from '@/services/photoStorage';

import { useAuthStore } from '@/store/authStore';
import { useFavoriteStore } from '@/store/favoriteStore';
import { useRecipeStore } from '@/store/recipeStore';
import { useUserRecipeStore } from '@/store/userRecipeStore';

import { useTheme } from '@/theme/useTheme';

import type { Recipe } from '@/types';
import type { RootStackParamList } from '@/navigation/types';

type Tab = 'favorites' | 'created';

type Navigation = NativeStackNavigationProp<
  RootStackParamList
>;

const EMPTY_RECIPES: Recipe[] = [];
const EMPTY_FAVORITES: string[] = [];

export function MyRecipesScreen() {
  const { theme } = useTheme();

  const navigation = useNavigation<Navigation>();

  const [activeTab, setActiveTab] =
    useState<Tab>('favorites');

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

  const deleteRecipe = useUserRecipeStore(
    (state) => state.deleteRecipe,
  );

  useEffect(() => {
    if (recipes.length === 0) {
      loadRecipes().catch(() => undefined);
    }
  }, [loadRecipes, recipes.length]);

  const allRecipes = useMemo(
    () => [...recipes, ...userRecipes],
    [recipes, userRecipes],
  );

  const favoriteRecipes = useMemo(
    () =>
      allRecipes.filter((recipe) =>
        favoriteIds.includes(recipe.id),
      ),
    [allRecipes, favoriteIds],
  );

  const displayedRecipes =
    activeTab === 'favorites'
      ? favoriteRecipes
      : userRecipes;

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

  const confirmDelete = (recipe: Recipe) => {
    Alert.alert(
      'Delete recipe',
      `Are you sure you want to delete "${recipe.title}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const handleDelete = async () => {
              const deleted = deleteRecipe(
                userId,
                recipe.id,
              );

              if (!deleted) {
                Alert.alert(
                  'Error',
                  'You cannot delete this recipe.',
                );
                return;
              }

              if (favoriteIds.includes(recipe.id)) {
                toggleFavorite(userId, recipe.id);
              }

              try {
                await deleteStoredPhoto(recipe.image);
              } catch {
                Alert.alert(
                  'Recipe deleted',
                  'The recipe was deleted, but its stored photo could not be removed.',
                );
              }
            };

            handleDelete().catch(() => {
              Alert.alert(
                'Error',
                'Unable to complete the deletion.',
              );
            });
          },
        },
      ],
    );
  };

  const renderRecipe = ({ item }: { item: Recipe }) => {
    const isCreatedByUser =
      item.createdByUserId === userId;

    const isFavorite = favoriteIds.includes(item.id);

    return (
      <View style={styles.recipeContainer}>
        <RecipeCard
          recipe={item}
          onPress={() => openRecipe(item)}
          isFavorite={isFavorite}
          onToggleFavorite={() =>
            toggleFavorite(userId, item.id)
          }
        />

        {activeTab === 'created' && isCreatedByUser ? (
          <View style={styles.actions}>
            <View style={styles.actionButton}>
              <AppButton
                title="Edit"
                variant="outline"
                onPress={() =>
                  navigation.navigate('RecipeForm', {
                    recipeId: item.id,
                  })
                }
              />
            </View>

            <View style={styles.actionButton}>
              <AppButton
                title="Delete"
                variant="outline"
                onPress={() => confirmDelete(item)}
              />
            </View>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <View style={styles.header}>
        <AppText variant="title">
          My Recipes
        </AppText>

        <AppButton
          title="Create recipe"
          onPress={() =>
            navigation.navigate('RecipeForm', undefined)
          }
        />
      </View>

      <View
        style={[
          styles.tabs,
          { backgroundColor: theme.colors.surfaceSecondary },
        ]}
      >
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{
            selected: activeTab === 'favorites',
          }}
          onPress={() => setActiveTab('favorites')}
          style={[
            styles.tab,
            activeTab === 'favorites' && {
              backgroundColor: theme.colors.primary,
            },
          ]}
        >
          <AppText
            weight="semibold"
            color={
              activeTab === 'favorites'
                ? theme.colors.onPrimary
                : theme.colors.text
            }
          >
            Favorites ({favoriteRecipes.length})
          </AppText>
        </Pressable>

        <Pressable
          accessibilityRole="tab"
          accessibilityState={{
            selected: activeTab === 'created',
          }}
          onPress={() => setActiveTab('created')}
          style={[
            styles.tab,
            activeTab === 'created' && {
              backgroundColor: theme.colors.primary,
            },
          ]}
        >
          <AppText
            weight="semibold"
            color={
              activeTab === 'created'
                ? theme.colors.onPrimary
                : theme.colors.text
            }
          >
            Created ({userRecipes.length})
          </AppText>
        </Pressable>
      </View>

      {activeTab === 'favorites' &&
      recipesStatus === 'loading' &&
      recipes.length === 0 ? (
        <AppText textAlign="center">
          Loading recipes...
        </AppText>
      ) : activeTab === 'favorites' &&
        recipesStatus === 'error' &&
        recipes.length === 0 ? (
        <View style={styles.empty}>
          <AppText color={theme.colors.danger}>
            {recipesError ?? 'Unable to load recipes.'}
          </AppText>

          <AppButton
            title="Retry"
            onPress={() =>
              loadRecipes().catch(() => undefined)
            }
          />
        </View>
      ) : (
        <FlatList
          data={displayedRecipes}
          keyExtractor={(item) => item.id}
          renderItem={renderRecipe}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <AppText
                color={theme.colors.textSecondary}
                textAlign="center"
              >
                {activeTab === 'favorites'
                  ? 'You have no favorite recipes yet.'
                  : 'You have not created any recipes yet.'}
              </AppText>

              {activeTab === 'created' ? (
                <AppButton
                  title="Create your first recipe"
                  onPress={() =>
                    navigation.navigate(
                      'RecipeForm',
                      undefined,
                    )
                  }
                />
              ) : null}
            </View>
          }
        />
      )}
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
    gap: 12,
  },
  tabs: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
  },
  list: {
    gap: 14,
    paddingBottom: 30,
  },
  recipeContainer: {
    gap: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
});
