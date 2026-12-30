
import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Signup: undefined;
};

export type MainTabParamList = {
  Discover: undefined;
  Favorites: undefined;
  MyRecipes: undefined;
  Shopping: undefined;
  Journal: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList> | undefined;
  Main: NavigatorScreenParams<MainTabParamList> | undefined;

  RecipeDetails: {
    recipeId: string;
  };

  RecipeForm: {
    recipeId?: string;
  } | undefined;

  JournalEntryForm: {
    entryId?: string;
    scannedRecipeId?: string;
  } | undefined;

  QRScanner: {
    entryId?: string;
  } | undefined;
};
