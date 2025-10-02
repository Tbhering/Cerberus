// app/(auth)/LoginScreen.tsx
import React, { useMemo, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ActivityIndicator,
  KeyboardAvoidingView, Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabaseClient';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [secure, setSecure] = useState(true);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'error' | 'info' | null; text?: string }>({ type: null });

  const canSubmit = useMemo(() => {
    // validação mínima só pra evitar clique com campos vazios
    return email.trim().length > 3 && password.length >= 3 && !loading;
  }, [email, password, loading]);

  async function handleSignIn() {
    if (!canSubmit) return;
    setMsg({ type: null });
    try {
      setLoading(true);

      console.log('[LOGIN] tentando login', { email });
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        console.error('[LOGIN] erro supabase', error);
        setMsg({ type: 'error', text: error.message });
        return;
      }

      // defesa extra: verifica se o perfil está ativo
      const { data: profile, error: pError } = await supabase
        .from('profiles')
        .select('is_active')
        .eq('id', data.user?.id)
        .maybeSingle();

      if (pError) {
        console.error('[LOGIN] erro consultando profile', pError);
        setMsg({ type: 'error', text: 'Falha ao verificar perfil. Tente novamente.' });
        return;
      }

      if (profile && profile.is_active === false) {
        await supabase.auth.signOut();
        setMsg({ type: 'error', text: 'Usuário inativo. Fale com o administrador.' });
        return;
      }

      console.log('[LOGIN] ok, redirecionando...');
      setMsg({ type: 'info', text: 'Login realizado. Redirecionando…' });
      router.replace('/'); // vai para as tabs
    } catch (e: any) {
      console.error('[LOGIN] exceção', e);
      setMsg({ type: 'error', text: e?.message ?? 'Erro inesperado. Tente novamente.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1, backgroundColor: '#0B0B0B' }}
    >
      <View style={{ flex: 1, padding: 20, maxWidth: 900, width: '100%', alignSelf: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 28, fontWeight: '800', color: '#fff', marginBottom: 24 }}>
          Acesso ao Cerberus
        </Text>

        {/* Mensagem de erro/estado */}
        {msg.type && (
          <View
            style={{
              backgroundColor: msg.type === 'error' ? '#7f1d1d' : '#1e3a8a',
              borderColor: msg.type === 'error' ? '#ef4444' : '#60a5fa',
              borderWidth: 1,
              padding: 10,
              borderRadius: 10,
              marginBottom: 12,
            }}>
            <Text style={{ color: '#fff' }}>{msg.text}</Text>
          </View>
        )}

        <Text style={{ color: '#d1d5db', marginBottom: 6 }}>E-mail</Text>
        <TextInput
          placeholder="seu.email@empresa.com"
          placeholderTextColor="#9ca3af"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={(v) => { setEmail(v); if (msg.type) setMsg({ type: null }); }}
          style={{
            borderWidth: 1, borderColor: '#374151', backgroundColor: '#111827',
            color: '#fff', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14
          }}
        />

        <Text style={{ color: '#d1d5db', marginTop: 14, marginBottom: 6 }}>Senha</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TextInput
            placeholder="••••••••"
            placeholderTextColor="#9ca3af"
            secureTextEntry={secure}
            value={password}
            onChangeText={(v) => { setPassword(v); if (msg.type) setMsg({ type: null }); }}
            onSubmitEditing={handleSignIn}
            style={{
              flex: 1, borderWidth: 1, borderColor: '#374151', backgroundColor: '#111827',
              color: '#fff', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14
            }}
          />
          <TouchableOpacity
            onPress={() => setSecure(s => !s)}
            style={{ marginLeft: 10, paddingHorizontal: 10, paddingVertical: 8 }}
          >
            <Text style={{ color: '#9ca3af' }}>{secure ? 'Mostrar' : 'Ocultar'}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={handleSignIn}
          disabled={!canSubmit}
          style={{
            marginTop: 20, backgroundColor: canSubmit ? '#2563eb' : '#1f2937',
            paddingVertical: 14, borderRadius: 12, alignItems: 'center'
          }}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={{ color: '#fff', fontWeight: '700' }}>Entrar</Text>}
        </TouchableOpacity>

        <Text style={{ color: '#6b7280', fontSize: 12, marginTop: 12 }}>
          Use as credenciais fornecidas pela administração.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}
