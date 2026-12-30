
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { DiscoverScreen } from '@/screens/discover/DiscoverScreen';
import { FavoritesScreen } from '@/screens/favorites/FavoritesScreen';
import { JournalScreen } from '@/screens/journal/JournalScreen';
import { MyRecipesScreen } from '@/screens/my-recipes/MyRecipesScreen';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { ShoppingScreen } from '@/screens/shopping/ShoppingScreen';

import { useTheme } from '@/theme/useTheme';

import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabNavigator() {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: theme.colors.surface,
        },
        headerTintColor: theme.colors.text,
        headerTitleStyle: {
          fontWeight: '700',
        },
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.border,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Discover"
        component={DiscoverScreen}
        options={{
          title: 'Discover',
          tabBarLabel: 'Discover',
        }}
      />

      <Tab.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{
          title: 'My Favorites',
          tabBarLabel: 'Favorites',
        }}
      />

      <Tab.Screen
        name="MyRecipes"
        component={MyRecipesScreen}
        options={{
          title: 'My Recipes',
          tabBarLabel: 'Recipes',
        }}
      />

      <Tab.Screen
        name="Shopping"
        component={ShoppingScreen}
        options={{
          title: 'Shopping List',
          tabBarLabel: 'Shopping',
        }}
      />

      <Tab.Screen
        name="Journal"
        component={JournalScreen}
        options={{
          title: 'Cooking Journal',
          tabBarLabel: 'Journal',
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
}
