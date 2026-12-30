import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { JournalEntryFormScreen } from '@/screens/journal/JournalEntryFormScreen';
import { QRScannerScreen } from '@/screens/qr/QRScannerScreen';
import { RecipeFormScreen } from '@/screens/my-recipes/RecipeFormScreen';
import { RecipeDetailsScreen } from '@/screens/recipes/RecipeDetailsScreen';

import { useAuthStore } from '@/store/authStore';

import { AuthNavigator } from './AuthNavigator';
import { MainTabNavigator } from './MainTabNavigator';

import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const currentUser = useAuthStore(
    (state) => state.currentUser,
  );

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      {currentUser === null ? (
        <Stack.Screen
          name="Auth"
          component={AuthNavigator}
        />
      ) : (
        <>
          <Stack.Screen
            name="Main"
            component={MainTabNavigator}
          />

          <Stack.Screen
            name="RecipeDetails"
            component={RecipeDetailsScreen}
            options={{
              headerShown: true,
              title: 'Recipe Details',
            }}
          />

          <Stack.Screen
            name="RecipeForm"
            component={RecipeFormScreen}
            options={{
              headerShown: true,
              title: 'Recipe Form',
            }}
          />

          <Stack.Screen
            name="JournalEntryForm"
            component={JournalEntryFormScreen}
            options={{
              headerShown: true,
              title: 'Journal Entry',
            }}
          />

          <Stack.Screen
            name="QRScanner"
            component={QRScannerScreen}
            options={{
              headerShown: true,
              title: 'Scan Recipe QR',
              presentation: 'modal',
            }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}