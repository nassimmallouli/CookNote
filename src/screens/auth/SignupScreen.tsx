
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

type Props = NativeStackScreenProps<AuthStackParamList, 'Signup'>;

export function SignupScreen({ navigation }: Props) {
  const { theme } = useTheme();

  const signUp = useAuthStore((state) => state.signUp);
  const clearError = useAuthStore((state) => state.clearError);
  const status = useAuthStore((state) => state.status);
  const error = useAuthStore((state) => state.error);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const isLoading = status === 'loading';

  function handleSignup() {
    clearError();

    signUp({
        name: name.trim(),
        email: email.trim(),
        password,
        confirmPassword,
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
            Create Account
          </AppText>

          <AppText color={theme.colors.textSecondary}>
            Join CookNote and organize your recipes.
          </AppText>
        </View>

        <View style={styles.form}>
          <AppInput
            label="Full name"
            placeholder="Your name"
            value={name}
            onChangeText={(value) => {
              setName(value);
              clearError();
            }}
            autoCapitalize="words"
          />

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
            placeholder="Minimum 8 characters"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              clearError();
            }}
            secureTextEntry
            autoCapitalize="none"
          />

          <AppInput
            label="Confirm password"
            placeholder="Repeat your password"
            value={confirmPassword}
            onChangeText={(value) => {
              setConfirmPassword(value);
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
            title="Create account"
            onPress={handleSignup}
            loading={isLoading}
            disabled={
              isLoading ||
              !name.trim() ||
              !email.trim() ||
              !password ||
              !confirmPassword
            }
          />

          <View style={styles.footer}>
            <AppText color={theme.colors.textSecondary}>
              Already have an account?
            </AppText>

            <AppButton
              title="Back to login"
              variant="outline"
              onPress={() => {
                clearError();
                navigation.goBack();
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
    marginBottom: 32,
    gap: 10,
  },
  form: {
    gap: 18,
  },
  footer: {
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
  },
});
