import React from 'react';
import { TouchableOpacity, ActivityIndicator } from 'react-native';
import { ThemedText } from '@/components/themed-text';

type Props = {
  title: React.ReactNode; // Aceita string ou nó React (ex: <ThemedText>)
  onPress: () => void;
  disabled?: boolean;
};

/**
 * Botão de submissão do formulário.
 * Garante que a prop 'title' é sempre renderizada de forma segura,
 * evitando o erro de "Text strings must be rendered within a <Text> component.".
 * A lógica de loading (ActivityIndicator) é tratada externamente em Forms.tsx.
 */
export function SubmitButton({ title, onPress, disabled }: Props) {
  const isDisabled = !!disabled;

  // 1. Determina o conteúdo a ser renderizado, garantindo que se for string,
  // ela seja envolta em <ThemedText>. Isso elimina o risco de texto nu.
  const content = (typeof title === 'string')
    ? (
      <ThemedText 
        style={{ color: isDisabled ? '#fff' : '#ffffffff', fontWeight: '900' }}
      >
        {title}
      </ThemedText>
    )
    : title; // Se já for um ReactNode (<ThemedText> de Forms.tsx), renderiza diretamente.

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      style={{
        marginTop: 16,
        backgroundColor: isDisabled ? '#1f2937' : '#000000ff',
        borderColor: '#fffffeff',
        borderWidth: isDisabled ? 0 : 2,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center', // Centraliza o conteúdo
        flexDirection: 'row', // Permite que ActivityIndicator e texto fiquem na mesma linha, se necessário
      }}
    >
      {/* O uso da variável 'content' garante que apenas um único nó React seguro 
      seja renderizado, eliminando o risco de vazamento de espaço em branco do JSX. */}
      {content}
    </TouchableOpacity>
  );
}