
import { useMemo } from 'react';
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  View,
} from 'react-native';

import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';

import { AppButton } from '@/components/atoms/AppButton';
import { AppText } from '@/components/atoms/AppText';
import { deleteStoredPhoto } from '@/services/photoStorage';
import { useAuthStore } from '@/store/authStore';
import { useJournalStore } from '@/store/journalStore';
import { useTheme } from '@/theme/useTheme';

import type { JournalEntry } from '@/types';
import type { RootStackParamList } from '@/navigation/types';

type Navigation = NativeStackNavigationProp<RootStackParamList>;

const EMPTY_ENTRIES: JournalEntry[] = [];

export function JournalScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<Navigation>();

  const userId = useAuthStore(
    (state) => state.currentUser?.id ?? '',
  );

  const entries = useJournalStore(
    (state) => state.entriesByUser[userId] ?? EMPTY_ENTRIES,
  );

  const removeEntry = useJournalStore(
    (state) => state.removeEntry,
  );

  const confirmDelete = (entry: JournalEntry) => {
    Alert.alert(
      'Delete journal entry',
      `Are you sure you want to delete "${entry.recipeTitle}"?`,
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
              removeEntry(userId, entry.id);

              try {
                await deleteStoredPhoto(entry.photoUri);
              } catch {
                Alert.alert(
                  'Entry deleted',
                  'The journal entry was deleted, but its stored photo could not be removed.',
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

  const sortedEntries = useMemo(
    () =>
      [...entries].sort(
        (first, second) =>
          new Date(second.date).getTime() -
          new Date(first.date).getTime(),
      ),
    [entries],
  );

  const renderEntry = ({ item }: { item: JournalEntry }) => (
    <View
      style={[
        styles.entryCard,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
        },
      ]}
    >
      <View style={styles.entryHeader}>
        <View style={styles.entryTitle}>
          <AppText variant="subtitle" weight="bold">
            {item.recipeTitle}
          </AppText>

          <AppText
            variant="caption"
            color={theme.colors.textSecondary}
          >
            {item.date}
          </AppText>
        </View>

        <AppText
          weight="bold"
          color={theme.colors.primary}
          accessibilityLabel={`Rating: ${item.rating} out of 5 stars`}
        >
          {'★'.repeat(item.rating)}
          {'☆'.repeat(5 - item.rating)}
        </AppText>
      </View>

      {item.comment.trim().length > 0 ? (
        <AppText color={theme.colors.textSecondary}>
          {item.comment}
        </AppText>
      ) : (
        <AppText
          variant="caption"
          color={theme.colors.textSecondary}
        >
          No comment.
        </AppText>
      )}

      {item.photoUri ? (
        <Image
          source={{ uri: item.photoUri }}
          style={styles.entryPhoto}
          resizeMode="cover"
          accessibilityLabel={`Photo for ${item.recipeTitle}`}
        />
      ) : null}

      <View style={styles.actions}>
        <View style={styles.actionButton}>
          <AppButton
            title="Edit"
            variant="outline"
            onPress={() =>
              navigation.navigate('JournalEntryForm', {
                entryId: item.id,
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

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.heading}>
          <AppText variant="title">
            Cooking Journal
          </AppText>

          <AppText color={theme.colors.textSecondary}>
            Keep track of your cooking experiences.
          </AppText>
        </View>

        <AppButton
          title="Add entry"
          onPress={() =>
            navigation.navigate('JournalEntryForm', undefined)
          }
        />
      </View>

      <FlatList
        data={sortedEntries}
        keyExtractor={(item) => item.id}
        renderItem={renderEntry}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <AppText variant="subtitle" weight="bold">
              Your journal is empty
            </AppText>

            <AppText
              color={theme.colors.textSecondary}
              textAlign="center"
            >
              Record your first cooking experience.
            </AppText>

            <AppButton
              title="Create your first entry"
              onPress={() =>
                navigation.navigate('JournalEntryForm', undefined)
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
  heading: {
    gap: 6,
  },
  list: {
    gap: 14,
    paddingBottom: 30,
    flexGrow: 1,
  },
  entryCard: {
    padding: 16,
    borderWidth: 1,
    borderRadius: 12,
    gap: 14,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  entryTitle: {
    flex: 1,
    gap: 4,
  },
  entryPhoto: {
    width: '100%',
    height: 210,
    borderRadius: 12,
    backgroundColor: '#EEEEEE',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    flex: 1,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 14,
  },
});
