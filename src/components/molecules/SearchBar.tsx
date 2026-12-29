
import {
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { useTheme } from '@/theme/useTheme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onClear?: () => void;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search recipes...',
  onClear,
}: SearchBarProps) {
  const { theme } = useTheme();

  const handleClear = () => {
    onChangeText('');
    onClear?.();
  };

  return (
    <View style={styles.container}>
      <AppInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        style={styles.input}
      />

      <View pointerEvents="none" style={styles.searchIcon}>
        <AppText color={theme.colors.textSecondary}>
          ⌕
        </AppText>
      </View>

      {value.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          hitSlop={10}
          onPress={handleClear}
          style={styles.clearButton}
        >
          <AppText
            color={theme.colors.textSecondary}
            weight="bold"
          >
            ×
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    position: 'relative',
    justifyContent: 'center',
  },

  input: {
    paddingLeft: 38,
    paddingRight: 42,
  },

  searchIcon: {
    position: 'absolute',
    left: 14,
    zIndex: 1,
  },

  clearButton: {
    position: 'absolute',
    right: 14,
    zIndex: 1,
    width: 28,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
