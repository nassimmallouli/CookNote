
import { FlatList, StyleSheet, View } from 'react-native';
import type { Recipe } from '@/types';
import { RecipeCard } from '@/components/molecules/RecipeCard';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/useTheme';

interface RecipeListProps {
  recipes: Recipe[];
  onRecipePress: (recipe: Recipe) => void;
  favoriteRecipeIds?: string[];
  onToggleFavorite?: (recipeId: string) => void;
  emptyMessage?: string;
  numColumns?: number;
}

function RecipeSeparator() {
  return <View style={styles.separator} />;
}

export function RecipeList({
  recipes,
  onRecipePress,
  favoriteRecipeIds = [],
  onToggleFavorite,
  emptyMessage = 'No recipes found.',
  numColumns = 1,
}: RecipeListProps) {
  const { theme } = useTheme();

  return (
    <FlatList
      data={recipes}
      key={numColumns}
      keyExtractor={recipe => recipe.id}
      numColumns={numColumns}
      scrollEnabled={false}
      contentContainerStyle={[
        styles.list,
        recipes.length === 0 ? styles.emptyList : undefined,
      ]}
      columnWrapperStyle={numColumns > 1 ? styles.row : undefined}
      ItemSeparatorComponent={RecipeSeparator}
      ListEmptyComponent={
        <AppText
          color={theme.colors.textSecondary}
          textAlign="center"
        >
          {emptyMessage}
        </AppText>
      }
      renderItem={({ item }) => (
        <View style={styles.item}>
          <RecipeCard
            recipe={item}
            onPress={() => onRecipePress(item)}
            isFavorite={favoriteRecipeIds.includes(item.id)}
            onToggleFavorite={
              onToggleFavorite
                ? () => onToggleFavorite(item.id)
                : undefined
            }
          />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingVertical: 8,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
    minHeight: 100,
  },
  row: {
    gap: 12,
    alignItems: 'flex-start',
  },
  item: {
    flex: 1,
  },
  separator: {
    height: 16,
  },
});
