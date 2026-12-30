
import { Alert, FlatList, StyleSheet, View } from 'react-native';

import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { RecipeCard } from '@/components/molecules/RecipeCard';

import { deleteStoredPhoto } from '@/services/photoStorage';

import { useAuthStore } from '@/store/authStore';
import { useFavoriteStore } from '@/store/favoriteStore';
import { useUserRecipeStore } from '@/store/userRecipeStore';

import { useTheme } from '@/theme/useTheme';

import type { RootStackParamList } from '@/navigation/types';
import type { Recipe } from '@/types';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

const EMPTY_RECIPES: Recipe[] = [];

export function MyRecipesScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<Navigation>();

  const currentUser = useAuthStore(
    (state) => state.currentUser,
  );

  const userId = currentUser?.id ?? '';

  const userRecipes = useUserRecipeStore(
    (state) =>
      state.recipesByUser[userId] ?? EMPTY_RECIPES,
  );

  const deleteRecipe = useUserRecipeStore(
    (state) => state.deleteRecipe,
  );

  const favoriteIds = useFavoriteStore(
    (state) =>
      state.favoritesByUser[userId] ?? [],
  );

  const toggleFavorite = useFavoriteStore(
    (state) => state.toggleFavorite,
  );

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

  const renderRecipe = ({ item }: { item: Recipe }) => (
    <View style={styles.recipeContainer}>
      <RecipeCard
        recipe={item}
        onPress={() =>
          navigation.navigate('RecipeForm', {
            recipeId: item.id,
          })
        }
        isFavorite={favoriteIds.includes(item.id)}
        onToggleFavorite={() =>
          toggleFavorite(userId, item.id)
        }
      />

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
    </View>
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

      <FlatList
        data={userRecipes}
        keyExtractor={(item) => item.id}
        renderItem={renderRecipe}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <AppText variant="subtitle">
              You have not created any recipes yet.
            </AppText>

            <AppText
              color={theme.colors.textSecondary}
              textAlign="center"
            >
              Create your first recipe and it will
              appear here.
            </AppText>

            <AppButton
              title="Create your first recipe"
              onPress={() =>
                navigation.navigate('RecipeForm', undefined)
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
    gap: 12,
  },
  list: {
    gap: 14,
    paddingBottom: 30,
    flexGrow: 1,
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
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
});
