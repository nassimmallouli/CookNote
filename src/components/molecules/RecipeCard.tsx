
import {
  Image,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import type { Recipe } from '@/types';

import { AppCard } from '@/components/atoms/AppCard';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/useTheme';

interface RecipeCardProps {
  recipe: Recipe;
  onPress: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

const difficultyLabels = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
} as const;

export function RecipeCard({
  recipe,
  onPress,
  isFavorite = false,
  onToggleFavorite,
}: RecipeCardProps) {
  const { theme } = useTheme();

  const totalTime =
    recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  return (
    <AppCard padding={12} style={styles.card}>
      <View style={styles.topRow}>
        <Pressable
          onPress={onPress}
          style={styles.recipeContent}
          accessibilityRole="button"
          accessibilityLabel={`View recipe ${recipe.title}`}
        >
          {recipe.image ? (
            <Image
              source={{ uri: recipe.image }}
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View
              style={[
                styles.image,
                styles.imagePlaceholder,
                {
                  backgroundColor: theme.colors.surfaceSecondary,
                },
              ]}
            >
              <AppText variant="title">🍽️</AppText>
            </View>
          )}

          <AppText weight="bold" variant="subtitle">
            {recipe.title}
          </AppText>

          <AppText
            variant="caption"
            color={theme.colors.textSecondary}
          >
            {totalTime} min · {difficultyLabels[recipe.difficulty]}
          </AppText>

          <AppText
            variant="caption"
            color={theme.colors.textSecondary}
          >
            {recipe.servings} servings
          </AppText>
        </Pressable>

        {onToggleFavorite ? (
          <Pressable
            onPress={onToggleFavorite}
            accessibilityRole="button"
            accessibilityLabel={
              isFavorite
                ? 'Remove from favorites'
                : 'Add to favorites'
            }
            accessibilityState={{ selected: isFavorite }}
            hitSlop={8}
            style={styles.favoriteButton}
          >
            <AppText
              color={
                isFavorite
                  ? theme.colors.danger
                  : theme.colors.textSecondary
              }
              weight="bold"
            >
              {isFavorite ? '♥' : '♡'}
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
  },

  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  recipeContent: {
    flex: 1,
    gap: 8,
  },

  image: {
    width: '100%',
    height: 140,
    borderRadius: 12,
  },

  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },

  favoriteButton: {
    padding: 8,
    marginLeft: 4,
  },
});
