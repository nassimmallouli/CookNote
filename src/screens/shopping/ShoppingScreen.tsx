
import { useMemo } from 'react';
import {
  Alert,
  Pressable,
  SectionList,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { useAuthStore } from '@/store/authStore';
import { useShoppingStore } from '@/store/shoppingStore';
import { useShoppingSummary } from '@/store/selectors';
import { useTheme } from '@/theme/useTheme';

import type { ShoppingItem } from '@/types';

interface ShoppingSection {
  title: string;
  recipeId: string;
  data: ShoppingItem[];
}

const EMPTY_ITEMS: ShoppingItem[] = [];
function getCheckboxStyle(
  checked: boolean,
  primaryColor: string,
  borderColor: string,
): ViewStyle {
  return {
    borderColor: checked ? primaryColor : borderColor,
    backgroundColor: checked ? primaryColor : 'transparent',
  };
}

export function ShoppingScreen() {
  const { theme } = useTheme();

  const userId = useAuthStore(
    (state) => state.currentUser?.id ?? '',
  );

  const items = useShoppingStore(
    (state) => state.itemsByUser[userId] ?? EMPTY_ITEMS,
  );

  const toggleItem = useShoppingStore(
    (state) => state.toggleItem,
  );

  const removeItem = useShoppingStore(
    (state) => state.removeItem,
  );

  const removeCheckedItems = useShoppingStore(
    (state) => state.removeCheckedItems,
  );

  const clearShoppingList = useShoppingStore(
    (state) => state.clearShoppingList,
  );

  const summary = useShoppingSummary(userId);

  const sections = useMemo<ShoppingSection[]>(() => {
    const groups = new Map<string, ShoppingSection>();

    for (const item of items) {
      const existingSection = groups.get(item.recipeId);

      if (existingSection) {
        existingSection.data.push(item);
      } else {
        groups.set(item.recipeId, {
          recipeId: item.recipeId,
          title: item.recipeTitle,
          data: [item],
        });
      }
    }

    return Array.from(groups.values());
  }, [items]);

  function confirmRemoveItem(item: ShoppingItem) {
    Alert.alert(
      'Remove ingredient',
      `Remove "${item.name}" from your shopping list?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeItem(userId, item.id),
        },
      ],
    );
  }

  function confirmRemoveChecked() {
    if (summary.checked === 0) {
      return;
    }

    Alert.alert(
      'Remove checked ingredients',
      `Remove ${summary.checked} checked ingredient(s)?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => removeCheckedItems(userId),
        },
      ],
    );
  }

  function confirmClearAll() {
    if (summary.total === 0) {
      return;
    }

    Alert.alert(
      'Clear shopping list',
      'Are you sure you want to remove all ingredients?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear all',
          style: 'destructive',
          onPress: () => clearShoppingList(userId),
        },
      ],
    );
  }

  function renderItem({ item }: { item: ShoppingItem }) {
    return (
      <View
        style={[
          styles.item,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.checked }}
          accessibilityLabel={`${item.name}, ${item.quantity} ${item.unit}`}
          onPress={() => toggleItem(userId, item.id)}
          style={styles.checkboxArea}
        >
          <View
            style={[
                styles.checkbox,
                getCheckboxStyle(
                    item.checked,
                    theme.colors.primary,
                    theme.colors.border,
                ),
            ]}
          >
            {item.checked ? (
              <AppText color={theme.colors.onPrimary} weight="bold">
                ✓
              </AppText>
            ) : null}
          </View>

          <View style={styles.itemText}>
            <AppText
              weight="semibold"
              color={
                item.checked
                  ? theme.colors.textSecondary
                  : theme.colors.text
              }
              style={
                item.checked
                  ? styles.checkedText
                  : undefined
              }
            >
              {item.name}
            </AppText>

            <AppText
              variant="caption"
              color={theme.colors.textSecondary}
            >
              {item.quantity} {item.unit}
            </AppText>
          </View>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remove ${item.name}`}
          hitSlop={10}
          onPress={() => confirmRemoveItem(item)}
          style={styles.removeButton}
        >
          <AppText
            color={theme.colors.danger}
            weight="bold"
          >
            ✕
          </AppText>
        </Pressable>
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
        <AppText variant="title" weight="bold">
          Shopping List
        </AppText>

        <AppText color={theme.colors.textSecondary}>
          Keep track of the ingredients you need.
        </AppText>
      </View>

      <View style={styles.statistics}>
        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <AppText
            variant="title"
            weight="bold"
            color={theme.colors.primary}
          >
            {summary.total}
          </AppText>
          <AppText variant="caption">
            Total
          </AppText>
        </View>

        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <AppText
            variant="title"
            weight="bold"
            color={theme.colors.success}
          >
            {summary.checked}
          </AppText>
          <AppText variant="caption">
            Checked
          </AppText>
        </View>

        <View
          style={[
            styles.statCard,
            { backgroundColor: theme.colors.surface },
          ]}
        >
          <AppText
            variant="title"
            weight="bold"
            color={theme.colors.warning}
          >
            {summary.unchecked}
          </AppText>
          <AppText variant="caption">
            Remaining
          </AppText>
        </View>
      </View>

      {summary.total > 0 ? (
        <View style={styles.actions}>
          <View style={styles.actionButton}>
            <AppButton
              title="Remove checked"
              variant="outline"
              disabled={summary.checked === 0}
              onPress={confirmRemoveChecked}
            />
          </View>

          <View style={styles.actionButton}>
            <AppButton
              title="Clear all"
              variant="outline"
              onPress={confirmClearAll}
            />
          </View>
        </View>
      ) : null}

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        renderSectionHeader={({ section }) => (
          <View
            style={[
              styles.sectionHeader,
              { backgroundColor: theme.colors.surfaceSecondary },
            ]}
          >
            <AppText weight="bold">
              {section.title}
            </AppText>

            <AppText
              variant="caption"
              color={theme.colors.textSecondary}
            >
              {section.data.length} ingredient(s)
            </AppText>
          </View>
        )}
        contentContainerStyle={
          sections.length === 0
            ? styles.emptyList
            : styles.list
        }
        stickySectionHeadersEnabled={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <AppText variant="subtitle" weight="bold">
              Your list is empty
            </AppText>

            <AppText
              color={theme.colors.textSecondary}
              textAlign="center"
            >
              Open a recipe and tap "Add to Shopping List"
              to add its ingredients here.
            </AppText>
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
    gap: 4,
  },
  statistics: {
    flexDirection: 'row',
    gap: 8,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    gap: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
  list: {
    paddingBottom: 24,
    gap: 8,
  },
  emptyList: {
    flexGrow: 1,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  sectionHeader: {
    padding: 12,
    borderRadius: 10,
    marginTop: 8,
    marginBottom: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 6,
  },
  checkboxArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemText: {
    flex: 1,
    gap: 2,
  },
  checkedText: {
    textDecorationLine: 'line-through',
  },
  removeButton: {
    padding: 8,
    marginLeft: 8,
  },
});
