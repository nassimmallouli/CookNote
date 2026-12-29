
import { darkColors, lightColors } from './colors';
import type { AppColors } from './colors';
import { spacing } from './spacing';
import { fontSizes, fontWeights, lineHeights } from './typography';

export type ThemeMode = 'light' | 'dark';

export interface AppTheme {
  mode: ThemeMode;
  colors: AppColors;
  spacing: typeof spacing;
  typography: {
    fontSizes: typeof fontSizes;
    fontWeights: typeof fontWeights;
    lineHeights: typeof lineHeights;
  };
}

export const themes: Record<ThemeMode, AppTheme> = {
  light: {
    mode: 'light',
    colors: lightColors,
    spacing,
    typography: {
      fontSizes,
      fontWeights,
      lineHeights,
    },
  },

  dark: {
    mode: 'dark',
    colors: darkColors,
    spacing,
    typography: {
      fontSizes,
      fontWeights,
      lineHeights,
    },
  },
};
