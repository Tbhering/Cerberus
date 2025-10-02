import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import Icon from 'react-native-vector-icons/MaterialIcons';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
  // ✅ aqui em cima, fora de screenOptions
  screenOptions={{
    headerShown: false,
    tabBarButton: HapticTab,
    tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
    tabBarStyle: { backgroundColor: '#000000ff', borderTopColor: '#000000ff', borderTopWidth: 1 },
    tabBarLabelStyle: { fontSize: 12 },
  }}
>

      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="forms/Forms"
        options={{
          title: 'Formulários',
          tabBarLabel: 'Formulários',
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="paperplane.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="logout"
        options={{
          title: 'Sair',
          tabBarLabel: 'Sair',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="arrow.backward.circle.fill" color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
