
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppButton } from '@/components/atoms/AppButton';
import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';
import { useAuthStore } from '@/store/authStore';
import { useTheme } from '@/theme/useTheme';

import type { AuthStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { theme } = useTheme();

  const login = useAuthStore((state) => state.login);
  const clearError = useAuthStore((state) => state.clearError);
  const status = useAuthStore((state) => state.status);
  const error = useAuthStore((state) => state.error);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const isLoading = status === 'loading';

  function handleLogin() {
    clearError();
    login({
        email: email.trim(),
        password,
    }).catch(() => undefined);
  }

  return (
    <KeyboardAvoidingView
      style={[
        styles.container,
        { backgroundColor: theme.colors.background },
      ]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <AppText variant="title" weight="bold">
            CookNote
          </AppText>

          <AppText variant="subtitle" color={theme.colors.textSecondary}>
            Welcome back!
          </AppText>

          <AppText color={theme.colors.textSecondary}>
            Sign in to continue your cooking journey.
          </AppText>
        </View>

        <View style={styles.form}>
          <AppInput
            label="Email"
            placeholder="example@email.com"
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              clearError();
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <AppInput
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              clearError();
            }}
            secureTextEntry
            autoCapitalize="none"
          />

          {error ? (
            <AppText color={theme.colors.danger}>
              {error}
            </AppText>
          ) : null}

          <AppButton
            title="Login"
            onPress={handleLogin}
            loading={isLoading}
            disabled={isLoading || !email.trim() || !password}
          />

          <View style={styles.footer}>
            <AppText color={theme.colors.textSecondary}>
              Don't have an account?
            </AppText>

            <AppButton
              title="Create account"
              variant="outline"
              onPress={() => {
                clearError();
                navigation.navigate('Signup');
              }}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    gap: 10,
  },
  form: {
    gap: 20,
  },
  footer: {
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
  },
});
