import React from 'react';
import { TextInput } from 'react-native';
import { Controller } from 'react-hook-form';
import { Field } from './Field';
import { styles } from '../style_explore';

export function InputText({ control, name, label, placeholder, error, multiline }:{
  control: any;
  name: string;
  label: string;
  placeholder?: string;
  error?: string;
  multiline?: boolean;
}) {
  return (
    <Field label={label} error={error}>
      <Controller
        control={control}
        name={name as any}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            placeholder={placeholder}
            value={String(value ?? '')}
            onChangeText={onChange}
            onBlur={onBlur}
            multiline={!!multiline}
            style={[styles.input, multiline && styles.inputMultiline]}
          />
        )}
      />
    </Field>
  );
}
