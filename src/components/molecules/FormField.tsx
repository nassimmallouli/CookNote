
import type { TextInputProps } from 'react-native';

import { AppInput } from '@/components/atoms/AppInput';
import { AppText } from '@/components/atoms/AppText';

interface FormFieldProps extends Omit<TextInputProps, 'style'> {
  label: string;
  error?: string;
  helperText?: string;
}

export function FormField({
  label,
  error,
  helperText,
  ...inputProps
}: FormFieldProps) {
  return (
    <>
      <AppInput
        {...inputProps}
        label={label}
        error={error}
      />

      {helperText && !error ? (
        <AppText variant="caption" color="#78716C">
          {helperText}
        </AppText>
      ) : null}
    </>
  );
}
