// app/(tabs)/Sair.tsx
import { useEffect } from 'react';
import { View, ActivityIndicator, Text } from 'react-native';
import { supabase } from '@/lib/supabaseClient';
import { useRouter } from 'expo-router';

export default function Sair() {
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        await supabase.auth.signOut();
        // Não precisa navegar: seu _layout já redireciona não-autenticado para (auth)
        // Se quiser forçar, use: router.replace('/'); e o _layout cuida do resto.
      } catch (e) {
        console.error('[Logout] erro ao sair:', e);
      }
    })();
  }, []);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#000' }}>
      <ActivityIndicator size="large" color="#ffd900ff" />
      <Text style={{ color: '#fff', marginTop: 8 }}>Saindo…</Text>
    </View>
  );
  
}
