// lib/supabaseClient.ts
import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

// ⚠️ Importa AsyncStorage só no nativo para evitar "window is not defined" no web/Node
let storage: any;
if (Platform.OS === 'web') {
  // No web, use localStorage (sem acessar window diretamente no escopo do módulo)
  storage =
    typeof globalThis !== 'undefined' && 'localStorage' in globalThis
      ? (globalThis as any).localStorage
      : undefined; // (fallback em memória se não existir)
} else {
  // No Android/iOS nativo, carrega AsyncStorage
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const AsyncStorage = require('@react-native-async-storage/async-storage').default;
  storage = AsyncStorage;
}

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage,
    persistSession: true,
    autoRefreshToken: true,
    // Só tenta ler token da URL no web
    detectSessionInUrl: Platform.OS === 'web',
  },
});
