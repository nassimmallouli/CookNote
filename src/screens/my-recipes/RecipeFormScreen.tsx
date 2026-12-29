
import { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { PhotoPicker } from '@/components/molecules/PhotoPicker';
import { useAuthStore } from '@/store/authStore';
import { useUserRecipeStore } from '@/store/userRecipeStore';
import { useTheme } from '@/theme/useTheme';

import type {
  Category,
  CreateRecipeInput,
  Difficulty,
  Ingredient,
} from '@/types';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'RecipeForm'
>;

interface IngredientDraft {
  name: string;
  quantity: string;
  unit: string;
}

const CATEGORIES: { value: Category; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'dessert', label: 'Dessert' },
  { value: 'snack', label: 'Snack' },
];

const DIFFICULTIES: {
  value: Difficulty;
  label: string;
}[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

const EMPTY_INGREDIENT: IngredientDraft = {
  name: '',
  quantity: '1',
  unit: '',
};

export function RecipeFormScreen({
  navigation,
  route,
}: Props) {
  const { theme } = useTheme();

  const currentUser = useAuthStore(
    (state) => state.currentUser,
  );

  const userId = currentUser?.id ?? '';
  const recipeId = route.params?.recipeId;

  const existingRecipe = useUserRecipeStore(
    (state) =>
      recipeId
        ? state.recipesByUser[userId]?.find(
            (recipe) => recipe.id === recipeId,
          )
        : undefined,
  );

  const createRecipe = useUserRecipeStore(
    (state) => state.createRecipe,
  );

  const updateRecipe = useUserRecipeStore(
    (state) => state.updateRecipe,
  );

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] =
    useState<Category>('breakfast');
  const [difficulty, setDifficulty] =
    useState<Difficulty>('easy');

  const [prepTime, setPrepTime] = useState('10');
  const [cookTime, setCookTime] = useState('15');
  const [servings, setServings] = useState('2');

  const [ingredients, setIngredients] = useState<
    IngredientDraft[]
  >([{ ...EMPTY_INGREDIENT }]);

  const [stepsText, setStepsText] = useState('');
  const [image, setImage] = useState<string | undefined>();

  const [validationError, setValidationError] =
    useState<string | null>(null);

  const isEditing = Boolean(recipeId);

  useEffect(() => {
    if (!isEditing || !existingRecipe) {
      return;
    }

    setTitle(existingRecipe.title);
    setDescription(existingRecipe.description);
    setCategory(existingRecipe.category);
    setDifficulty(existingRecipe.difficulty);
    setPrepTime(String(existingRecipe.prepTimeMinutes));
    setCookTime(String(existingRecipe.cookTimeMinutes));
    setServings(String(existingRecipe.servings));
    setImage(existingRecipe.image);

    setIngredients(
      existingRecipe.ingredients.map((ingredient) => ({
        name: ingredient.name,
        quantity: String(ingredient.quantity),
        unit: ingredient.unit,
      })),
    );

    setStepsText(existingRecipe.steps.join('\n'));
  }, [existingRecipe, isEditing]);

  const updateIngredient = (
    index: number,
    field: keyof IngredientDraft,
    value: string,
  ) => {
    setIngredients((previous) =>
      previous.map((ingredient, currentIndex) =>
        currentIndex === index
          ? { ...ingredient, [field]: value }
          : ingredient,
      ),
    );
  };

  const addIngredient = () => {
    setIngredients((previous) => [
      ...previous,
      { ...EMPTY_INGREDIENT },
    ]);
  };

  const removeIngredient = (index: number) => {
    setIngredients((previous) =>
      previous.filter((_, currentIndex) => currentIndex !== index),
    );
  };

  const validateAndSave = () => {
    if (!userId) {
      setValidationError('You must be logged in.');
      return;
    }

    if (!title.trim()) {
      setValidationError('Recipe title is required.');
      return;
    }

    if (!description.trim()) {
      setValidationError('Description is required.');
      return;
    }

    const parsedPrepTime = Number(prepTime);
    const parsedCookTime = Number(cookTime);
    const parsedServings = Number(servings);

    if (
      !Number.isInteger(parsedPrepTime) ||
      parsedPrepTime < 0 ||
      !Number.isInteger(parsedCookTime) ||
      parsedCookTime < 0
    ) {
      setValidationError(
        'Preparation and cooking times must be valid non-negative integers.',
      );
      return;
    }

    if (
      !Number.isInteger(parsedServings) ||
      parsedServings < 1 ||
      parsedServings > 8
    ) {
      setValidationError(
        'Servings must be between 1 and 8.',
      );
      return;
    }

    const validIngredientDrafts = ingredients.filter(
      (ingredient) =>
        ingredient.name.trim() ||
        ingredient.unit.trim() ||
        ingredient.quantity.trim(),
    );

    if (validIngredientDrafts.length === 0) {
      setValidationError('Add at least one ingredient.');
      return;
    }

    const parsedIngredients: Ingredient[] = [];

    for (const [index, ingredient] of validIngredientDrafts.entries()) {
      const quantity = Number(ingredient.quantity);

      if (
        !ingredient.name.trim() ||
        !ingredient.unit.trim() ||
        !Number.isFinite(quantity) ||
        quantity <= 0
      ) {
        setValidationError(
          `Ingredient ${index + 1}: enter a name, a positive quantity and a unit.`,
        );
        return;
      }

      parsedIngredients.push({
        id: `ingredient-${index + 1}-${Date.now()}`,
        name: ingredient.name.trim(),
        quantity,
        unit: ingredient.unit.trim(),
      });
    }

    const parsedSteps = stepsText
      .split('\n')
      .map((step) => step.trim())
      .filter(Boolean);

    if (parsedSteps.length === 0) {
      setValidationError(
        'Add at least one preparation step.',
      );
      return;
    }

    const input: CreateRecipeInput = {
      title: title.trim(),
      description: description.trim(),
      category,
      difficulty,
      prepTimeMinutes: parsedPrepTime,
      cookTimeMinutes: parsedCookTime,
      servings: parsedServings,
      ingredients: parsedIngredients,
      steps: parsedSteps,
      image,
    };

    try {
      if (isEditing && recipeId) {
        const updated = updateRecipe(
          userId,
          recipeId,
          input,
        );

        if (!updated) {
          setValidationError(
            'You cannot edit this recipe.',
          );
          return;
        }
      } else {
        createRecipe(userId, input);
      }

      setValidationError(null);

      Alert.alert(
        'Success',
        isEditing
          ? 'Recipe updated successfully.'
          : 'Recipe created successfully.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ],
      );
    } catch {
      setValidationError(
        'Unable to save this recipe. Please try again.',
      );
    }
  };

  if (isEditing && !existingRecipe) {
    return (
      <View
        style={[
          styles.centered,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <AppText variant="title">
          Recipe not found
        </AppText>

        <AppButton
          title="Go back"
          onPress={() => navigation.goBack()}
          variant="outline"
        />
      </View>
    );
  }

  return (
    <ScrollView
      style={{
        backgroundColor: theme.colors.background,
      }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <AppText variant="title">
        {isEditing ? 'Edit Recipe' : 'Create Recipe'}
      </AppText>

      <AppInput
        label="Recipe title"
        placeholder="Example: Homemade pasta"
        value={title}
        onChangeText={setTitle}
        maxLength={80}
      />

      <AppInput
        label="Description"
        placeholder="Describe your recipe..."
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={3}
        style={styles.multiline}
        maxLength={500}
      />

      <PhotoPicker
        value={image}
        onChange={setImage}
      />

      <AppText weight="semibold">Category</AppText>

      <View style={styles.options}>
        {CATEGORIES.map((item) => {
          const selected = category === item.value;

          return (
            <AppButton
              key={item.value}
              title={item.label}
              variant={selected ? 'primary' : 'outline'}
              onPress={() => setCategory(item.value)}
            />
          );
        })}
      </View>

      <AppText weight="semibold">Difficulty</AppText>

      <View style={styles.options}>
        {DIFFICULTIES.map((item) => (
          <AppButton
            key={item.value}
            title={item.label}
            variant={
              difficulty === item.value
                ? 'primary'
                : 'outline'
            }
            onPress={() => setDifficulty(item.value)}
          />
        ))}
      </View>

      <AppInput
        label="Preparation time (minutes)"
        value={prepTime}
        onChangeText={setPrepTime}
        keyboardType="number-pad"
      />

      <AppInput
        label="Cooking time (minutes)"
        value={cookTime}
        onChangeText={setCookTime}
        keyboardType="number-pad"
      />

      <AppInput
        label="Servings (1-8)"
        value={servings}
        onChangeText={setServings}
        keyboardType="number-pad"
      />

      <View style={styles.sectionHeader}>
        <AppText variant="subtitle" weight="bold">
          Ingredients
        </AppText>

        <AppButton
          title="Add ingredient"
          variant="outline"
          onPress={addIngredient}
        />
      </View>

      {ingredients.map((ingredient, index) => (
        <View
          key={`ingredient-${index}`}
          style={[
            styles.ingredientCard,
            {
              borderColor: theme.colors.border,
              backgroundColor: theme.colors.surface,
            },
          ]}
        >
          <AppText weight="semibold">
            Ingredient {index + 1}
          </AppText>

          <AppInput
            label="Name"
            placeholder="Tomato"
            value={ingredient.name}
            onChangeText={(value) =>
              updateIngredient(index, 'name', value)
            }
          />

          <View style={styles.row}>
            <View style={styles.flex}>
              <AppInput
                label="Quantity"
                placeholder="2"
                value={ingredient.quantity}
                onChangeText={(value) =>
                  updateIngredient(index, 'quantity', value)
                }
                keyboardType="decimal-pad"
              />
            </View>

            <View style={styles.flex}>
              <AppInput
                label="Unit"
                placeholder="kg, g, ml..."
                value={ingredient.unit}
                onChangeText={(value) =>
                  updateIngredient(index, 'unit', value)
                }
              />
            </View>
          </View>

          {ingredients.length > 1 ? (
            <AppButton
              title="Remove ingredient"
              variant="outline"
              onPress={() => removeIngredient(index)}
            />
          ) : null}
        </View>
      ))}

      <AppText variant="subtitle" weight="bold">
        Preparation steps
      </AppText>

      <AppInput
        label="One step per line"
        placeholder={'1. Prepare ingredients\n2. Cook the recipe'}
        value={stepsText}
        onChangeText={setStepsText}
        multiline
        numberOfLines={6}
        style={styles.stepsInput}
      />

      {validationError ? (
        <AppText color={theme.colors.danger}>
          {validationError}
        </AppText>
      ) : null}

      <AppButton
        title={isEditing ? 'Save changes' : 'Create recipe'}
        onPress={validateAndSave}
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
    gap: 16,
    paddingBottom: 40,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 16,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  ingredientCard: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  flex: {
    flex: 1,
  },
  multiline: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  stepsInput: {
    minHeight: 140,
    textAlignVertical: 'top',
  },
});
