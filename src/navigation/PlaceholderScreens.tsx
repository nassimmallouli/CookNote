import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/useTheme';

interface PlaceholderScreenProps {
  title: string;
  description: string;
}

function PlaceholderScreen({
  title,
  description,
}: PlaceholderScreenProps) {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
      ]}
    >
      <AppText variant="title">{title}</AppText>

      <AppText
        color={theme.colors.textSecondary}
        textAlign="center"
      >
        {description}
      </AppText>
    </View>
  );
}

export function LoginScreen() {
  return (
    <PlaceholderScreen
      title="Welcome to CookNote"
      description="Login screen — coming soon."
    />
  );
}

export function SignupScreen() {
  return (
    <PlaceholderScreen
      title="Create your account"
      description="Signup screen — coming soon."
    />
  );
}

export function DiscoverScreen() {
  return (
    <PlaceholderScreen
      title="Discover"
      description="Explore your favorite recipes."
    />
  );
}

export function MyRecipesScreen() {
  return (
    <PlaceholderScreen
      title="My Recipes"
      description="Your created recipes and favorites."
    />
  );
}

export function ShoppingScreen() {
  return (
    <PlaceholderScreen
      title="Shopping List"
      description="Manage your shopping ingredients."
    />
  );
}

export function JournalScreen() {
  return (
    <PlaceholderScreen
      title="Cooking Journal"
      description="Keep track of your cooking experiences."
    />
  );
}

export function ProfileScreen() {
  return (
    <PlaceholderScreen
      title="Profile"
      description="Manage your account and preferences."
    />
  );
}

export function QRScannerScreen() {
  return (
    <PlaceholderScreen
      title="QR Scanner"
      description="Scan a CookNote recipe QR code."
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
});