
export const lightColors = {
  primary: '#E76F51',
  primaryDark: '#C65338',
  onPrimary: '#FFFFFF',

  background: '#FFF9F5',
  surface: '#FFFFFF',
  surfaceSecondary: '#F5EDE7',

  text: '#292524',
  textSecondary: '#78716C',

  border: '#E7DED7',
  placeholder: '#A8A29E',

  success: '#27845A',
  danger: '#DC4545',
  warning: '#D99A28',

  overlay: 'rgba(0, 0, 0, 0.45)',
} as const;

export const darkColors = {
  primary: '#F28B70',
  primaryDark: '#D66A50',
  onPrimary: '#21130F',

  background: '#171412',
  surface: '#24201D',
  surfaceSecondary: '#302A26',

  text: '#F5F0EC',
  textSecondary: '#B8ADA5',

  border: '#453C36',
  placeholder: '#91847B',

  success: '#55B982',
  danger: '#F07171',
  warning: '#E8B75D',

  overlay: 'rgba(0, 0, 0, 0.65)',
} as const;

export type AppColors = {
  [Key in keyof typeof lightColors]: string;
};
