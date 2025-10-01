import React from 'react';
import { View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { styles } from '../style_explore';

export function DateRow({ value, label, onPress }:{
  value: Date;
  label: string;
  onPress: () => void;
}) {
  return (
    <View style={styles.dateRow}>
      <ThemedText>{label}</ThemedText>
      <ThemedText onPress={onPress} style={styles.linkBtn}>Alterar</ThemedText>
    </View>
  );
}
