
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import type { CompositeNavigationProp } from '@react-navigation/native';
import { useNavigation } from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { useAuthStore } from '@/store/authStore';
import { useFavoriteStore } from '@/store/favoriteStore';
import { useRecipeStore } from '@/store/recipeStore';
import { useTheme } from '@/theme/useTheme';

import type { Category, Recipe } from '@/types';
import type {
  MainTabParamList,
  RootStackParamList,
} from '@/navigation/types';

type DiscoverNavigation = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Discover'>,
  NativeStackNavigationProp<RootStackParamList>
>;

const categories: { label: string; value: Category }[] = [
  { label: 'Breakfast', value: 'breakfast' },
  { label: 'Lunch', value: 'lunch' },
  { label: 'Dinner', value: 'dinner' },
  { label: 'Dessert', value: 'dessert' },
  { label: 'Snack', value: 'snack' },
];

const EMPTY_FAVORITES: string[] = [];

export function DiscoverScreen() {
  const navigation = useNavigation<DiscoverNavigation>();
  const { theme } = useTheme();

  const userId = useAuthStore(
    (state) => state.currentUser?.id,
  );

  const recipes = useRecipeStore((state) => state.recipes);
  const recipeOfTheDay = useRecipeStore(
    (state) => state.recipeOfTheDay,
  );

  const status = useRecipeStore(
    (state) => state.recipesStatus,
  );

  const error = useRecipeStore(
    (state) => state.recipesError,
  );

  const recipeOfTheDayStatus = useRecipeStore(
    (state) => state.recipeOfTheDayStatus,
  );

  const recipeOfTheDayError = useRecipeStore(
    (state) => state.recipeOfTheDayError,
  );

  const loadRecipes = useRecipeStore(
    (state) => state.loadRecipes,
  );

  const loadRandomRecipe = useRecipeStore(
    (state) => state.loadRandomRecipe,
  );

  const searchRecipes = useRecipeStore(
    (state) => state.searchRecipes,
  );

  const loadRecipesByCategory = useRecipeStore(
    (state) => state.loadRecipesByCategory,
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

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] =
    useState<Category | null>(null);

  useEffect(() => {
    loadRandomRecipe().catch(() => undefined);
  }, [loadRandomRecipe]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (query.trim().length > 0) {
        searchRecipes(query.trim()).catch(() => undefined);
      } else if (selectedCategory !== null) {
        loadRecipesByCategory(selectedCategory).catch(
          () => undefined,
        );
      } else {
        loadRecipes().catch(() => undefined);
      }
    }, 400);

    return () => clearTimeout(timeout);
  }, [
    query,
    selectedCategory,
    searchRecipes,
    loadRecipesByCategory,
    loadRecipes,
  ]);

  function openRecipe(recipe: Recipe) {
    navigation.navigate('RecipeDetails', {
      recipeId: recipe.id,
    });
  }

  function handleRetryRecipes() {
    if (query.trim().length > 0) {
      searchRecipes(query.trim()).catch(() => undefined);
    } else if (selectedCategory !== null) {
      loadRecipesByCategory(selectedCategory).catch(
        () => undefined,
      );
    } else {
      loadRecipes().catch(() => undefined);
    }
  }

  function renderRecipe(item: Recipe) {
    const isFavorite = favoriteIds.includes(item.id);

    return (
      <View
        style={[
          styles.recipeCard,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <Pressable
          style={styles.recipeContent}
          onPress={() => openRecipe(item)}
        >
          <AppText variant="subtitle" weight="semibold">
            {item.title}
          </AppText>

          <AppText color={theme.colors.textSecondary}>
            {item.description}
          </AppText>

          <AppText
            variant="caption"
            color={theme.colors.textSecondary}
          >
            {item.difficulty} ·{' '}
            {item.prepTimeMinutes + item.cookTimeMinutes} min
          </AppText>
        </Pressable>

        <AppButton
          title={isFavorite ? '♥' : '♡'}
          variant="outline"
          disabled={!userId}
          onPress={() => {
            if (userId) {
              toggleFavorite(userId, item.id);
            }
          }}
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <AppText variant="title" weight="bold">
        Discover
      </AppText>

      <AppText color={theme.colors.textSecondary}>
        Find your next favorite meal.
      </AppText>

      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Search recipes or ingredients..."
        placeholderTextColor={theme.colors.placeholder}
        autoCapitalize="none"
        style={[
          styles.searchInput,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
            color: theme.colors.text,
          },
        ]}
      />

      <AppText variant="subtitle" weight="semibold">
        Categories
      </AppText>

      <FlatList
        data={categories}
        numColumns={2}
        scrollEnabled={false}
        keyExtractor={(item) => item.value}
        columnWrapperStyle={styles.categoryRow}
        renderItem={({ item }) => {
          const selected = selectedCategory === item.value;

          return (
            <Pressable
              onPress={() => {
                setSelectedCategory(
                  selected ? null : item.value,
                );
              }}
              style={[
                styles.category,
                {
                  backgroundColor: selected
                    ? theme.colors.primary
                    : theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <AppText
                weight="semibold"
                color={
                  selected
                    ? theme.colors.onPrimary
                    : theme.colors.text
                }
              >
                {item.label}
              </AppText>
            </Pressable>
          );
        }}
      />

      <View
        style={[
          styles.featuredCard,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.primary,
          },
        ]}
      >
        <AppText variant="subtitle" weight="bold">
          Recipe of the Day
        </AppText>

        {recipeOfTheDayStatus === 'loading' ? (
          <View style={styles.featuredMessage}>
            <ActivityIndicator color={theme.colors.primary} />

            <AppText color={theme.colors.textSecondary}>
              Loading recipe of the day...
            </AppText>
          </View>
        ) : recipeOfTheDayStatus === 'error' ? (
          <View style={styles.featuredMessage}>
            <AppText color={theme.colors.danger}>
              {recipeOfTheDayError ??
                'Unable to load recipe of the day.'}
            </AppText>

            <AppButton
              title="Retry"
              variant="outline"
              onPress={() => {
                loadRandomRecipe().catch(() => undefined);
              }}
            />
          </View>
        ) : recipeOfTheDay !== null ? (
          <View style={styles.featuredMessage}>
            <AppText variant="title">
              {recipeOfTheDay.title}
            </AppText>

            <AppText color={theme.colors.textSecondary}>
              {recipeOfTheDay.description}
            </AppText>

            <AppButton
              title="View recipe"
              onPress={() => openRecipe(recipeOfTheDay)}
            />
          </View>
        ) : (
          <AppText color={theme.colors.textSecondary}>
            No featured recipe available.
          </AppText>
        )}
      </View>

      <View style={styles.sectionHeader}>
        <AppText variant="subtitle" weight="semibold">
          {query.trim()
            ? 'Search Results'
            : selectedCategory
              ? `${selectedCategory} Recipes`
              : 'All Recipes'}
        </AppText>

        {selectedCategory !== null || query.length > 0 ? (
          <AppButton
            title="Clear filters"
            variant="outline"
            onPress={() => {
              setQuery('');
              setSelectedCategory(null);
            }}
          />
        ) : null}
      </View>

      {status === 'loading' ? (
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
          style={styles.loader}
        />
      ) : status === 'error' ? (
        <View style={styles.message}>
          <AppText color={theme.colors.danger}>
            {error ?? 'Unable to load recipes.'}
          </AppText>

          <AppButton
            title="Retry"
            onPress={handleRetryRecipes}
          />
        </View>
      ) : recipes.length === 0 ? (
        <View style={styles.message}>
          <AppText color={theme.colors.textSecondary}>
            No recipes found. Try another search.
          </AppText>
        </View>
      ) : (
        <View style={styles.recipeList}>
          {recipes.map((recipe) => (
            <View key={recipe.id}>
              {renderRecipe(recipe)}
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    gap: 16,
  },
  searchInput: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
  },
  categoryRow: {
    gap: 12,
    marginBottom: 12,
  },
  category: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  featuredCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 18,
    gap: 12,
  },
  featuredMessage: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  recipeList: {
    gap: 12,
  },
  recipeCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  recipeContent: {
    flex: 1,
    gap: 6,
  },
  loader: {
    marginVertical: 30,
  },
  message: {
    alignItems: 'center',
    gap: 12,
    padding: 20,
  },
});
