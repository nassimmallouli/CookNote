
import {
  Text,
  type TextProps,
  type TextStyle,
} from 'react-native';

import { useTheme } from '@/theme/useTheme';

type TextVariant =
  | 'title'
  | 'subtitle'
  | 'body'
  | 'caption';

type TextWeight =
  | 'regular'
  | 'medium'
  | 'semibold'
  | 'bold';

interface AppTextProps extends TextProps {
  variant?: TextVariant;
  weight?: TextWeight;
  color?: string;
  children: React.ReactNode;
}

export function AppText({
  variant = 'body',
  weight = 'regular',
  color,
  style,
  children,
  ...rest
}: AppTextProps) {
  const { theme } = useTheme();

  const variantStyles: Record<TextVariant, TextStyle> = {
    title: {
      fontSize: theme.typography.fontSizes['3xl'],
      lineHeight: 36,
    },
    subtitle: {
      fontSize: theme.typography.fontSizes.xl,
      lineHeight: 28,
    },
    body: {
      fontSize: theme.typography.fontSizes.md,
      lineHeight: 24,
    },
    caption: {
      fontSize: theme.typography.fontSizes.sm,
      lineHeight: 20,
    },
  };

  const textStyle: TextStyle = {
    color: color ?? theme.colors.text,
    fontWeight: theme.typography.fontWeights[weight],
  };

  return (
    <Text
      {...rest}
      style={[
        variantStyles[variant],
        textStyle,
        style,
      ]}
    >
      {children}
    </Text>
  );
}
