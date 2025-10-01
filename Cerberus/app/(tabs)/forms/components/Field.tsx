import React from 'react';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { styles } from '../style_explore';

export function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <ThemedView style={styles.fieldContainer}>
      <ThemedText style={styles.fieldLabel}>{label}</ThemedText>
      {children}
      {!!error && <ThemedText style={styles.fieldError}>{error}</ThemedText>}
    </ThemedView>
  );
}
