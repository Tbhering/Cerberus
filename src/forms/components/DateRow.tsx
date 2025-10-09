import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { ThemedText } from '@/components/themed-text';

type Props = {
  value: Date;
  label: React.ReactNode;   // string ou nó
  onPress: () => void;
};

export function DateRow({ label, onPress }: Props) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#111',
        backgroundColor: '#fff',
        paddingVertical: 12,
        paddingHorizontal: 14,
      }}
    >
      {typeof label === 'string'
        ? <ThemedText style={{ color: '#111', fontSize: 16 }}>{label}</ThemedText>
        : label}

      <ThemedText style={{ color: '#111', fontWeight: '800' }}>Alterar</ThemedText>
    </TouchableOpacity>
  );
}
