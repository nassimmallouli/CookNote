
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  View,
} from 'react-native';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';

import { deleteStoredPhotos } from '@/services/photoStorage';

import { useAuthStore } from '@/store/authStore';
import { useFavoriteStore } from '@/store/favoriteStore';
import { useJournalStore } from '@/store/journalStore';
import { useShoppingStore } from '@/store/shoppingStore';
import { useUserRecipeStore } from '@/store/userRecipeStore';

import {
  useFavoriteCount,
  useJournalSummary,
  useShoppingSummary,
} from '@/store/selectors';

import { useSettingsStore } from '@/store/settingsStore';
import { useTheme } from '@/theme/useTheme';

export function ProfileScreen() {
  const { theme } = useTheme();

  const currentUser = useAuthStore(
    (state) => state.currentUser,
  );

  const logout = useAuthStore(
    (state) => state.logout,
  );

  const deleteAccount = useAuthStore(
    (state) => state.deleteAccount,
  );

  const themeMode = useSettingsStore(
    (state) => state.theme,
  );

  const simulateErrors = useSettingsStore(
    (state) => state.simulateErrors,
  );

  const setTheme = useSettingsStore(
    (state) => state.setTheme,
  );

  const setSimulateErrors = useSettingsStore(
    (state) => state.setSimulateErrors,
  );

  const userId = currentUser?.id ?? '';

  const favoriteCount = useFavoriteCount(userId);
  const shoppingSummary = useShoppingSummary(userId);
  const journalSummary = useJournalSummary(userId);

  const userRecipeCount = useUserRecipeStore(
    (state) =>
      (state.recipesByUser[userId] ?? []).length,
  );

  const clearFavorites = useFavoriteStore(
    (state) => state.clearFavorites,
  );

  const clearShoppingList = useShoppingStore(
    (state) => state.clearShoppingList,
  );

  const clearJournal = useJournalStore(
    (state) => state.clearJournal,
  );

  const clearUserRecipes = useUserRecipeStore(
    (state) => state.clearUserRecipes,
  );

  const confirmLogout = () => {
    Alert.alert(
      'Log out',
      'Are you sure you want to log out?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Log out',
          style: 'destructive',
          onPress: logout,
        },
      ],
    );
  };

  const handleDeleteAccount = async () => {
    if (!userId) {
      return;
    }

    const journalPhotos = (
      useJournalStore.getState().entriesByUser[userId] ?? []
    ).map((entry) => entry.photoUri);

    const recipePhotos = (
      useUserRecipeStore.getState().recipesByUser[userId] ?? []
    ).map((recipe) => recipe.image);

    const photoUris = [...journalPhotos, ...recipePhotos];

    clearFavorites(userId);
    clearShoppingList(userId);
    clearJournal(userId);
    clearUserRecipes(userId);

    let photoCleanupFailed = false;

    try {
      await deleteStoredPhotos(photoUris);
    } catch {
      photoCleanupFailed = true;
    }

    deleteAccount(userId);

    if (photoCleanupFailed) {
      Alert.alert(
        'Account deleted',
        'Your account and local data were deleted, but some stored photos could not be removed.',
      );
    }
  };

  const confirmDeleteAccount = () => {
    if (!userId) {
      return;
    }

    Alert.alert(
      'Delete account',
      'This action permanently deletes your account and all its local data. This cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete account',
          style: 'destructive',
          onPress: () => {
            handleDeleteAccount().catch(() => {
              Alert.alert(
                'Error',
                'Something went wrong while deleting your account.',
              );
            });
          },
        },
      ],
    );
  };

  if (!currentUser) {
    return (
      <View
        style={[
          styles.centered,
          {
            backgroundColor: theme.colors.background,
          },
        ]}
      >
        <AppText variant="title">
          No user session
        </AppText>
      </View>
    );
  }

  return (
    <ScrollView
      style={{
        backgroundColor: theme.colors.background,
      }}
      contentContainerStyle={styles.container}
    >
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.surface,
            borderColor: theme.colors.border,
          },
        ]}
      >
        <AppText variant="title">
          {currentUser.name}
        </AppText>

        <AppText color={theme.colors.textSecondary}>
          {currentUser.email}
        </AppText>

        <AppText
          variant="caption"
          color={theme.colors.textSecondary}
        >
          Member since{' '}
          {new Date(currentUser.createdAt).toLocaleDateString()}
        </AppText>
      </View>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="bold">
          My Statistics
        </AppText>

        <View style={styles.statsGrid}>
          <StatCard
            label="My Recipes"
            value={userRecipeCount}
          />

          <StatCard
            label="Favorites"
            value={favoriteCount}
          />

          <StatCard
            label="Shopping Items"
            value={shoppingSummary.total}
          />

          <StatCard
            label="Journal Entries"
            value={journalSummary.totalEntries}
          />
        </View>

        <View
          style={[
            styles.averageCard,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <AppText color={theme.colors.textSecondary}>
            Average cooking rating
          </AppText>

          <AppText
            variant="title"
            color={theme.colors.primary}
          >
            {journalSummary.totalEntries > 0
              ? `${journalSummary.averageRating} / 5`
              : 'No ratings yet'}
          </AppText>
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="bold">
          Appearance
        </AppText>

        <View
          style={[
            styles.settingRow,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={styles.settingDescription}>
            <AppText weight="semibold">
              Dark mode
            </AppText>

            <AppText
              variant="caption"
              color={theme.colors.textSecondary}
            >
              Switch between light and dark appearance.
            </AppText>
          </View>

          <Switch
            value={themeMode === 'dark'}
            onValueChange={(enabled) =>
              setTheme(enabled ? 'dark' : 'light')
            }
            trackColor={{
              false: theme.colors.border,
              true: theme.colors.primary,
            }}
            thumbColor={theme.colors.surface}
          />
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="bold">
          Developer Settings
        </AppText>

        <View
          style={[
            styles.settingRow,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <View style={styles.settingDescription}>
            <AppText weight="semibold">
              Simulate repository errors
            </AppText>

            <AppText
              variant="caption"
              color={theme.colors.textSecondary}
            >
              Randomly simulate recipe loading failures.
            </AppText>
          </View>

          <Switch
            value={simulateErrors}
            onValueChange={setSimulateErrors}
            trackColor={{
              false: theme.colors.border,
              true: theme.colors.primary,
            }}
            thumbColor={theme.colors.surface}
          />
        </View>
      </View>

      <View style={styles.section}>
        <AppText variant="subtitle" weight="bold">
          Account
        </AppText>

        <AppButton
          title="Log out"
          variant="outline"
          onPress={confirmLogout}
        />

        <AppButton
          title="Delete account and local data"
          variant="outline"
          onPress={confirmDeleteAccount}
        />
      </View>
    </ScrollView>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.statCard,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <AppText variant="title" color={theme.colors.text}>
        {value}
      </AppText>

      <AppText
        variant="caption"
        color={theme.colors.textSecondary}
      >
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    gap: 24,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  section: {
    gap: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    width: '48%',
    flexGrow: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  averageCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    gap: 12,
  },
  settingDescription: {
    flex: 1,
    gap: 5,
  },
});
