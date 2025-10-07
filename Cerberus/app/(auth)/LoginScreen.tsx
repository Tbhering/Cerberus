// app/(auth)/LoginScreen.tsx
import React, { useMemo, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ActivityIndicator,
  KeyboardAvoidingView, Platform, ImageBackground, StatusBar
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
    return email.trim().length > 3 && password.length >= 3 && !loading;
  }, [email, password, loading]);

  async function handleSignIn() {
    if (!canSubmit) return;
    setMsg({ type: null });
    try {
      setLoading(true);
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMsg({ type: 'error', text: error.message });
        return;
      }

      const { data: profile, error: pError } = await supabase
        .from('profiles')
        .select('is_active')
        .eq('id', data.user?.id)
        .maybeSingle();

      if (pError) {
        setMsg({ type: 'error', text: 'Falha ao verificar perfil. Tente novamente.' });
        return;
      }

      if (profile && profile.is_active === false) {
        await supabase.auth.signOut();
        setMsg({ type: 'error', text: 'Usuário inativo. Fale com o administrador.' });
        return;
      }

      setMsg({ type: 'info', text: 'Login realizado. Redirecionando…' });
      router.replace('/');
    } catch (e: any) {
      setMsg({ type: 'error', text: e?.message ?? 'Erro inesperado. Tente novamente.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ flex: 1 }}
    >
      <StatusBar barStyle="light-content" />
      <ImageBackground
        source={{ uri: 'https://i.imgur.com/LCHHuxm.png' }}
        resizeMode="contain"
        style={{ flex: 1, backgroundColor: '#ffffffff' }}
        imageStyle={{transform: [{ scale: 1.1 }], opacity: 0.5 }}
        
      >
        {/* Overlay para contraste */}
        <View style={{ flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.7)' }}>
          {/* Conteúdo da tela de login */}
          <View
            style={{
              flex: 1,
              padding: 20,
              maxWidth: 350,
              width: '100%',
              alignSelf: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 28, fontWeight: '800', color: '#ffffffff', marginBottom: 24 }}>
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
                }}
              >
                <Text style={{ color: '#fff' }}>{msg.text}</Text>
              </View>
            )}
              {/* E-mail */}
              <Text style={{ color: '#d1d5db', marginBottom: 6 }}>E-mail</Text>
              <View style={{
                borderRadius: 12,
                overflow: 'hidden',
                backgroundColor: '#111827',
                borderWidth: 1,
                borderColor: '#374151',
              }}>
                <TextInput
                  placeholder="seu.email@pignus.com"
                  placeholderTextColor="#9ca3af"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={(v) => { setEmail(v); if (msg.type) setMsg({ type: null }); }}

                  // ⬇️ PROPs (fora do style)
                  underlineColorAndroid="transparent"
                  autoComplete="email"
                  importantForAutofill="yes"
                  textContentType="emailAddress"
                  selectionColor="#FFC400"

                  // ⬇️ Estilo do texto/campo
                  style={{
                    color: '#fff',
                    paddingVertical: 12,
                    paddingHorizontal: 14,
                    fontSize: 15,
                  }}
                />
              </View>

              {/* Senha */}
              <Text style={{ color: '#d1d5db', marginTop: 14, marginBottom: 6 }}>Senha</Text>
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                borderRadius: 12,
                overflow: 'hidden',
                backgroundColor: '#111827',
                borderWidth: 1,
                borderColor: '#374151',
              }}>
                <TextInput
                  placeholder="••••••••"
                  placeholderTextColor="#9ca3af"
                  secureTextEntry={secure}
                  value={password}
                  onChangeText={(v) => { setPassword(v); if (msg.type) setMsg({ type: null }); }}
                  onSubmitEditing={handleSignIn}

                  // ⬇️ PROPs (fora do style)
                  underlineColorAndroid="transparent"
                  autoComplete="password"
                  importantForAutofill="yes"
                  textContentType="password"
                  selectionColor="#FFC400"

                  style={{
                    flex: 1,
                    color: '#fff',
                    paddingVertical: 12,
                    paddingHorizontal: 14,
                    fontSize: 15,
                  }}
                />

                <TouchableOpacity
                  onPress={() => setSecure((s) => !s)}
                  style={{ paddingHorizontal: 10, paddingVertical: 8 }}
                >
                  <Text style={{ color: '#9ca3af' }}>{secure ? 'Mostrar' : 'Ocultar'}</Text>
                </TouchableOpacity>
              </View>



            <TouchableOpacity
              onPress={handleSignIn}
              disabled={!canSubmit}
              style={{
                marginTop: 20,
                backgroundColor: canSubmit ? '#FFC400' : '#ffc400ff', // amarelo PCM quando habilitado
                paddingVertical: 14,
                borderRadius: 12,
                alignItems: 'center',
                borderWidth: canSubmit ? 2 : 0,
                borderColor: canSubmit ? '#111' : 'transparent',
              }}
            >
              {loading
                ? <ActivityIndicator color="#111" />
                : <Text style={{ color: canSubmit ? '#111' : '#fff', fontWeight: '800' }}>Entrar</Text>}
            </TouchableOpacity>

            <Text style={{ color: '#ffffffff', fontSize: 16, marginTop: 12 }}>
              Use as credenciais fornecidas pela administração.
            </Text>
          </View>
        </View>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}
