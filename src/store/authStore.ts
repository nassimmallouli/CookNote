
import { create } from 'zustand';
import {
  createJSONStorage,
  persist,
} from 'zustand/middleware';
import { randomUUID } from 'react-native-quick-crypto';

import type {
  LoginInput,
  SignUpInput,
  StoredAccount,
  User,
} from '@/types';

import { hashPassword, verifyPassword } from '@/utils/passwordHasher';
import { zustandStorage } from './storage';

export type AuthStatus =
  | 'idle'
  | 'loading'
  | 'success'
  | 'error';

interface AuthState {
  accounts: StoredAccount[];
  currentUser: User | null;
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  status: AuthStatus;
  error: string | null;

  signUp: (input: SignUpInput) => Promise<boolean>;
  login: (input: LoginInput) => Promise<boolean>;
  logout: () => void;
  deleteAccount: (userId: string) => void;
  clearError: () => void;
}

function validateSignUp(
  input: SignUpInput,
): string | null {
  if (input.name.trim().length < 2) {
    return 'Name must contain at least 2 characters.';
  }

  const email = input.email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Please enter a valid email address.';
  }

  if (input.password.length < 8) {
    return 'Password must contain at least 8 characters.';
  }

  if (input.password !== input.confirmPassword) {
    return 'Passwords do not match.';
  }

  return null;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accounts: [],
      currentUser: null,
      hasHydrated: false,

      setHasHydrated: (value) => {
        set({ hasHydrated: value });
      },

      status: 'idle',
      error: null,

      signUp: async (input) => {
        const validationError = validateSignUp(input);

        if (validationError) {
          set({
            status: 'error',
            error: validationError,
          });
          return false;
        }

        const normalizedEmail =
          input.email.trim().toLowerCase();

        const accountExists = get().accounts.some(
          (account) => account.email === normalizedEmail,
        );

        if (accountExists) {
          set({
            status: 'error',
            error: 'An account with this email already exists.',
          });
          return false;
        }

        set({ status: 'loading', error: null });

        try {
          const credentials = await hashPassword(input.password);

          // Re-check after asynchronous hashing.
          const emailAlreadyRegistered = get().accounts.some(
            (account) => account.email === normalizedEmail,
          );

          if (emailAlreadyRegistered) {
            set({
              status: 'error',
              error: 'An account with this email already exists.',
            });
            return false;
          }

          const account: StoredAccount = {
            id: randomUUID(),
            name: input.name.trim(),
            email: normalizedEmail,
            createdAt: new Date().toISOString(),
            passwordHash: credentials.passwordHash,
            passwordSalt: credentials.passwordSalt,
          };

          const user: User = {
            id: account.id,
            name: account.name,
            email: account.email,
            createdAt: account.createdAt,
          };

          set((state) => ({
            accounts: [...state.accounts, account],
            currentUser: user,
            status: 'success',
            error: null,
          }));

          return true;
        } catch {
          set({
            status: 'error',
            error: 'Unable to create your account. Please try again.',
          });

          return false;
        }
      },

      login: async (input) => {
        const normalizedEmail =
          input.email.trim().toLowerCase();

        if (!normalizedEmail || !input.password) {
          set({
            status: 'error',
            error: 'Invalid email or password.',
          });
          return false;
        }

        set({ status: 'loading', error: null });

        try {
          const account = get().accounts.find(
            (item) => item.email === normalizedEmail,
          );

          if (!account) {
            set({
              status: 'error',
              error: 'Invalid email or password.',
            });
            return false;
          }

          const passwordIsValid = await verifyPassword(
            input.password,
            account.passwordHash,
            account.passwordSalt,
          );

          if (!passwordIsValid) {
            set({
              status: 'error',
              error: 'Invalid email or password.',
            });
            return false;
          }

          const user: User = {
            id: account.id,
            name: account.name,
            email: account.email,
            createdAt: account.createdAt,
          };

          set({
            currentUser: user,
            status: 'success',
            error: null,
          });

          return true;
        } catch {
          set({
            status: 'error',
            error: 'Unable to sign in. Please try again.',
          });

          return false;
        }
      },

      logout: () => {
        set({
          currentUser: null,
          status: 'idle',
          error: null,
        });
      },

      deleteAccount: (userId) => {
        set((state) => ({
          accounts: state.accounts.filter(
            (account) => account.id !== userId,
          ),
          currentUser:
            state.currentUser?.id === userId
              ? null
              : state.currentUser,
          status: 'idle',
          error: null,
        }));
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'cooknote-auth',
      storage: createJSONStorage(() => zustandStorage),

      // Persist account credentials and session only.
      partialize: (state) => ({
        accounts: state.accounts,
        currentUser: state.currentUser,
      }),

      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
