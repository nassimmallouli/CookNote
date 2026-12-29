
import {
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';

import type { Category } from '@/types';

import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/useTheme';

type CategoryFilter = Category | 'all';

interface CategoryListProps {
  selectedCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
}

const categories: {
  id: CategoryFilter;
  label: string;
}[] = [
  { id: 'all', label: 'All' },
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'dessert', label: 'Dessert' },
  { id: 'snack', label: 'Snack' },
];

export function CategoryList({
  selectedCategory,
  onSelectCategory,
}: CategoryListProps) {
  const { theme } = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {categories.map((category) => {
        const isSelected = selectedCategory === category.id;

        return (
          <Pressable
            key={category.id}
            onPress={() => onSelectCategory(category.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            style={[
              styles.category,
              {
                backgroundColor: isSelected
                  ? theme.colors.primary
                  : theme.colors.surface,
                borderColor: theme.colors.border,
              },
            ]}
          >
            <AppText
              weight="medium"
              color={
                isSelected
                  ? theme.colors.onPrimary
                  : theme.colors.text
              }
            >
              {category.label}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
    paddingVertical: 8,
  },

  category: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
  },
});
