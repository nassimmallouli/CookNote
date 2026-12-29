
import { useState } from 'react';

import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import { useTheme } from '@/theme/useTheme';
import { AppText } from './AppText';

interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function AppInput({
  label,
  error,
  secureTextEntry = false,
  style,
  ...rest
}: AppInputProps) {
  const { theme } = useTheme();

  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const isPasswordField = secureTextEntry;

  return (
    <View style={styles.container}>
      {label ? (
        <AppText weight="medium">
          {label}
        </AppText>
      ) : null}

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: theme.colors.surface,
            borderColor: error
              ? theme.colors.danger
              : theme.colors.border,
          },
        ]}
      >
        <TextInput
          {...rest}
          secureTextEntry={
            isPasswordField && !isPasswordVisible
          }
          placeholderTextColor={theme.colors.placeholder}
          style={[
            styles.input,
            { color: theme.colors.text },
            style,
          ]}
        />

        {isPasswordField ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              isPasswordVisible
                ? 'Hide password'
                : 'Show password'
            }
            onPress={() =>
              setIsPasswordVisible((previous) => !previous)
            }
            hitSlop={8}
          >
            <AppText color={theme.colors.primary} weight="semibold">
              {isPasswordVisible ? 'Hide' : 'Show'}
            </AppText>
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <AppText
          variant="caption"
          color={theme.colors.danger}
        >
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
    width: '100%',
  },

  inputContainer: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },

  input: {
    flex: 1,
    minHeight: 48,
    fontSize: 16,
    paddingVertical: 10,
  },
});
