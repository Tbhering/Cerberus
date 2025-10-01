import React from 'react';
import { View } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { styles } from '../style_explore';

export function SubmitButton({ title, onPress, disabled }:{
  title: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.submitWrap}>
      <ThemedText
        onPress={disabled ? undefined : onPress}
        style={[styles.submitText, disabled && styles.submitTextDisabled]}
      >
        {title}
      </ThemedText>
    </View>
  );
}
