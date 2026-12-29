
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';

import type { ReactNode } from 'react';

import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/useTheme';

interface AppLayoutProps {
  children: ReactNode;
  title?: string;
  headerRight?: ReactNode;
  scrollable?: boolean;
  padding?: number;
}

export function AppLayout({
  children,
  title,
  headerRight,
  scrollable = true,
  padding = 20,
}: AppLayoutProps) {
  const { theme, mode } = useTheme();

  const content = scrollable ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.scrollContent, { padding }]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, styles.fixedContent, { padding }]}>
      {children}
    </View>
  );

  return (
    <SafeAreaView
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
      ]}
      edges={['top', 'bottom']}
    >
      <StatusBar
        barStyle={mode === 'dark' ? 'light-content' : 'dark-content'}
      />

      {title || headerRight ? (
        <View
          style={[
            styles.header,
            { borderBottomColor: theme.colors.border },
          ]}
        >
          {title ? (
            <AppText variant="subtitle" weight="bold">
              {title}
            </AppText>
          ) : (
            <View />
          )}

          {headerRight}
        </View>
      ) : null}

      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    minHeight: 60,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  scrollContent: {
    gap: 16,
  },
  fixedContent: {
    gap: 16,
  },
});
