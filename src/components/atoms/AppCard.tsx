
import {
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native';

import type { ReactNode } from 'react';

import { useTheme } from '@/theme/useTheme';

interface AppCardProps extends ViewProps {
  children: ReactNode;
  padding?: number;
  elevated?: boolean;
}

export function AppCard({
  children,
  padding = 16,
  elevated = false,
  style,
  ...rest
}: AppCardProps) {
  const { theme } = useTheme();

  return (
    <View
      {...rest}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          padding,
        },
        elevated ? styles.elevated : undefined,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
  },

  elevated: {
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
});
