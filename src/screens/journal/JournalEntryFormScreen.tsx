import { useEffect, useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Pressable,
  View,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { randomUUID } from 'react-native-quick-crypto';

import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { PhotoPicker } from '@/components/molecules/PhotoPicker';

import { useAuthStore } from '@/store/authStore';
import { useJournalStore } from '@/store/journalStore';
import { useRecipeStore } from '@/store/recipeStore';
import { useUserRecipeStore } from '@/store/userRecipeStore';
import { useTheme } from '@/theme/useTheme';

import type { JournalEntry, Recipe } from '@/types';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'JournalEntryForm'
>;

const EMPTY_RECIPES: Recipe[] = [];

function getTodayDate(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parts = value.split('-');

  if (parts.length !== 3) {
    return false;
  }

  const yearPart = parts[0];
  const monthPart = parts[1];
  const dayPart = parts[2];

  if (
    yearPart === undefined ||
    monthPart === undefined ||
    dayPart === undefined
  ) {
    return false;
  }

  const year = Number(yearPart);
  const month = Number(monthPart);
  const day = Number(dayPart);

  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day)
  ) {
    return false;
  }

  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

export function JournalEntryFormScreen({
  navigation,
  route,
}: Props) {
  const { theme } = useTheme();

  const entryId = route.params?.entryId;
  const scannedRecipeId = route.params?.scannedRecipeId;

  const isEditing = Boolean(entryId);

  const userId = useAuthStore(
    (state) => state.currentUser?.id ?? '',
  );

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

  const userRecipes = useUserRecipeStore(
    (state) => state.recipesByUser[userId] ?? EMPTY_RECIPES,
  );

  const existingEntry = useJournalStore(
    (state) =>
      entryId
        ? state.entriesByUser[userId]?.find(
            (entry) => entry.id === entryId,
          )
        : undefined,
  );

  const addEntry = useJournalStore(
    (state) => state.addEntry,
  );

  const updateEntry = useJournalStore(
    (state) => state.updateEntry,
  );

  const allRecipes = useMemo(
    () => [...recipes, ...userRecipes],
    [recipes, userRecipes],
  );

  const [selectedRecipeId, setSelectedRecipeId] = useState('');
  const [date, setDate] = useState(getTodayDate());
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [comment, setComment] = useState('');
  const [photoUri, setPhotoUri] = useState<string | undefined>();
  const [validationError, setValidationError] =
    useState<string | null>(null);

  useEffect(() => {
    if (recipes.length === 0 && recipesStatus === 'idle') {
      loadRecipes().catch(() => undefined);
    }
  }, [loadRecipes, recipes.length, recipesStatus]);

  useEffect(() => {
    if (!existingEntry) {
      return;
    }

    setSelectedRecipeId(existingEntry.recipeId);
    setDate(existingEntry.date);
    setRating(existingEntry.rating);
    setComment(existingEntry.comment);
    setPhotoUri(existingEntry.photoUri);
  }, [existingEntry]);

  useEffect(() => {
    if (!scannedRecipeId) {
      return;
    }

    // Wait until built-in recipes finish loading.
    if (
      recipesStatus === 'idle' ||
      recipesStatus === 'loading'
    ) {
      return;
    }

    const matchingRecipe = allRecipes.find(
      (recipe) => recipe.id === scannedRecipeId,
    );

    if (matchingRecipe) {
      setSelectedRecipeId(matchingRecipe.id);
      setValidationError(null);
    } else {
      setValidationError(
        'No recipe was found for this QR code. Please select a recipe manually.',
      );
    }

    // Clear the parameter so the same scan is not processed again.
    navigation.setParams({
      scannedRecipeId: undefined,
    });
  }, [
    allRecipes,
    navigation,
    recipesStatus,
    scannedRecipeId,
  ]);

  const selectedRecipe = allRecipes.find(
    (recipe) => recipe.id === selectedRecipeId,
  );

  const validateAndSave = () => {
    if (!userId) {
      setValidationError('You must be logged in.');
      return;
    }

    if (!selectedRecipe) {
      setValidationError('Please select a recipe.');
      return;
    }

    if (!isValidDate(date.trim())) {
      setValidationError(
        'Enter a valid date using YYYY-MM-DD format.',
      );
      return;
    }

    const entry: JournalEntry = {
      id: existingEntry?.id ?? randomUUID(),
      recipeId: selectedRecipe.id,
      recipeTitle: selectedRecipe.title,
      date: date.trim(),
      rating,
      comment: comment.trim(),
      ...(photoUri ? { photoUri } : {}),
    };

    try {
      if (isEditing && entryId) {
        updateEntry(userId, entryId, {
          recipeId: entry.recipeId,
          recipeTitle: entry.recipeTitle,
          date: entry.date,
          rating: entry.rating,
          comment: entry.comment,
          photoUri,
        });
      } else {
        addEntry(userId, entry);
      }

      setValidationError(null);
      navigation.goBack();
    } catch {
      setValidationError(
        'Unable to save this journal entry. Please try again.',
      );
    }
  };

  if (isEditing && !existingEntry) {
    return (
      <View
        style={[
          styles.centered,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <AppText variant="title">
          Journal entry not found
        </AppText>

        <AppButton
          title="Go back"
          variant="outline"
          onPress={() => navigation.goBack()}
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
      <AppText variant="title">
        {isEditing ? 'Edit Journal Entry' : 'New Journal Entry'}
      </AppText>

      <AppText color={theme.colors.textSecondary}>
        Select the recipe you prepared.
      </AppText>

      <AppButton
        title="Scan recipe QR code"
        variant="outline"
        onPress={() => {
          setValidationError(null);

          navigation.navigate(
            'QRScanner',
            entryId ? { entryId } : undefined,
          );
        }}
      />

      {recipesStatus === 'loading' && recipes.length === 0 ? (
        <AppText color={theme.colors.textSecondary}>
          Loading recipes...
        </AppText>
      ) : null}

      {recipesStatus === 'error' && recipes.length === 0 ? (
        <View style={styles.errorContainer}>
          <AppText color={theme.colors.danger}>
            {recipesError ?? 'Unable to load recipes.'}
          </AppText>

          <AppButton
            title="Retry"
            variant="outline"
            onPress={() => loadRecipes().catch(() => undefined)}
          />
        </View>
      ) : null}

      <View style={styles.recipeSection}>
        <AppText variant="subtitle" weight="bold">
          Available recipes ({allRecipes.length})
        </AppText>

        {allRecipes.map((recipe) => {
          const selected = recipe.id === selectedRecipeId;

          return (
            <Pressable
              key={recipe.id}
              onPress={() => {
                setSelectedRecipeId(recipe.id);
                setValidationError(null);
              }}
              style={[
                styles.recipeOption,
                {
                  backgroundColor: selected
                    ? theme.colors.primary
                    : theme.colors.surface,
                  borderColor: selected
                    ? theme.colors.primary
                    : theme.colors.border,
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
                {recipe.title}
              </AppText>

              {selected ? (
                <AppText color={theme.colors.onPrimary}>
                  Selected
                </AppText>
              ) : null}
            </Pressable>
          );
        })}

        {allRecipes.length === 0 &&
        recipesStatus !== 'loading' ? (
          <AppText color={theme.colors.textSecondary}>
            No recipes available. Create a recipe first.
          </AppText>
        ) : null}
      </View>

      <AppInput
        label="Date (YYYY-MM-DD)"
        placeholder="2026-12-29"
        value={date}
        onChangeText={setDate}
        maxLength={10}
      />

      <View style={styles.ratingSection}>
        <AppText variant="subtitle" weight="bold">
          Your rating
        </AppText>

        <View style={styles.ratingRow}>
          {([1, 2, 3, 4, 5] as const).map((value) => (
            <Pressable
              key={value}
              onPress={() => setRating(value)}
              style={styles.ratingButton}
              accessibilityRole="button"
              accessibilityLabel={`Rate ${value} out of 5`}
            >
              <AppText
                color={
                  value <= rating
                    ? theme.colors.primary
                    : theme.colors.placeholder
                }
                weight="bold"
              >
                ★
              </AppText>
            </Pressable>
          ))}
        </View>

        <AppText color={theme.colors.textSecondary}>
          {rating} out of 5
        </AppText>
      </View>

      <AppInput
        label="Comment"
        placeholder="How did it go? What would you change next time?"
        value={comment}
        onChangeText={setComment}
        multiline
        numberOfLines={5}
        style={styles.commentInput}
        maxLength={1000}
      />

      <PhotoPicker
        value={photoUri}
        onChange={setPhotoUri}
      />

      {validationError ? (
        <AppText color={theme.colors.danger}>
          {validationError}
        </AppText>
      ) : null}

      <AppButton
        title={isEditing ? 'Save changes' : 'Save journal entry'}
        onPress={validateAndSave}
        disabled={allRecipes.length === 0}
      />

      <AppButton
        title="Cancel"
        variant="outline"
        onPress={() => navigation.goBack()}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    gap: 18,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  recipeSection: {
    gap: 10,
  },
  recipeOption: {
    padding: 14,
    borderWidth: 1,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  errorContainer: {
    gap: 10,
  },
  ratingSection: {
    gap: 10,
  },
  ratingRow: {
    flexDirection: 'row',
    gap: 12,
  },
  ratingButton: {
    padding: 4,
  },
  commentInput: {
    minHeight: 120,
    textAlignVertical: 'top',
  },
});