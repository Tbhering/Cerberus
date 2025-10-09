import React from 'react';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { styles } from '../style_explore';

type Props = {
  label?: React.ReactNode;   // aceita string OU nó
  error?: React.ReactNode;   // idem
  children: React.ReactNode;
};

export function Field({ label, error, children }: Props) {
  return (
    <ThemedView style={styles.fieldContainer}>
      {label != null
        ? (typeof label === 'string'
            ? <ThemedText style={styles.fieldLabel}>{label}</ThemedText>
            : label)   // se já vier um <Text>/<ThemedText>, renderiza direto
        : null}

      {children}

      {error
        ? (typeof error === 'string'
            ? <ThemedText style={styles.fieldError}>{error}</ThemedText>
            : error)
        : null}
    </ThemedView>
  );
}
