import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useRouter, useSegments } from 'expo-router';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { supabase } from '../lib/supabaseClient'; // ajuste o caminho se seu client estiver em outro lugar

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  // --- NOVO: controle de sessão + navegação protegida
  const [loading, setLoading] = useState(true);
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthed(!!session);
      setLoading(false);
    })();

    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      setIsAuthed(!!session);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (loading || isAuthed === null) return;

    const inLoginGroup = segments[0] === '(auth)'; // sua pasta de login
    if (!isAuthed && !inLoginGroup) {
      router.replace('/(auth)/LoginScreen');
    }
    if (isAuthed && inLoginGroup) {
      router.replace('/'); // vai para seu grupo (tabs)
    }
  }, [segments, isAuthed, loading, router]);

  if (loading || isAuthed === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }
  // --- FIM NOVO

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        {/* NOVO: registra o grupo de login no Stack (sem header) */}
        <Stack.Screen name="(loguin)" options={{ headerShown: false }} />
        {/* EXISTENTE: suas tabs continuam como âncora */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}
