import React, { useState, useRef } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  View,
  Image as RNImage,
  ScrollView,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Fonts } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import { Buffer } from 'buffer';
import { Image } from "react-native";

/* ===== Helpers ===== */
function uid() {
  const h = Math.random().toString(16).slice(2, 8).toUpperCase();
  return `CER-${h}`;
}

async function pickImageAsync(): Promise<string | null> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert('Permissão negada', 'Conceda acesso às fotos para anexar o registro.');
    return null;
  }
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    quality: 0.8,
  });
  if (res.canceled) return null;
  return res.assets[0].uri;
}

function guessMime(uri: string) {
  const u = (uri || '').toLowerCase();
  if (u.endsWith('.png')) return 'image/png';
  if (u.endsWith('.jpg') || u.endsWith('.jpeg')) return 'image/jpeg';
  return 'image/jpeg';
}

/** Converte file:// ou content:// em bytes + mime */
async function uriToBytes(uri: string): Promise<{ bytes: Uint8Array; mime: string }> {
  const mime = guessMime(uri);
  try {
    const resp = await fetch(uri as any);
    const ab = await resp.arrayBuffer();
    return { bytes: new Uint8Array(ab), mime };
  } catch {
    // 👇 use string literal
    const base64 = await FileSystem.readAsStringAsync(uri, { encoding: 'base64' as const });
    const bytes = new Uint8Array(Buffer.from(base64, 'base64')); // 👈 Buffer resolve tipagem e runtime
    return { bytes, mime };
  }
}

/* ===== Schema/Tipos ===== */
const schema = z.object({
  id: z.string(),
  data: z.date(),
  encarregados: z.string().min(1, 'Obrigatório'),
  tecnicoSeguranca: z.string().min(1, 'Obrigatório'),
  nomeLider: z.string().min(1, 'Obrigatório'),
  equipeAtuante: z.string().min(1, 'Obrigatório'),
  siteMina: z.string().min(1, 'Selecione o site/mina'),
  ordemYss: z.string().optional().or(z.literal('')),
  ativoVale: z.string().min(1, 'Obrigatório'),
  tarefa: z.string().min(1, 'Obrigatório'),
  statusAtividade: z.enum(['Planejada', 'Em execução', 'Concluída', 'Interrompida']),
  acompanhamento: z.string().optional().or(z.literal('')),
  intercorrencias: z.string().optional().or(z.literal('')),
  idProjeto: z.string().optional().or(z.literal('')),
  horarioDisponibilidade: z.date(),
  horarioInicio: z.date(),
  horarioFim: z.date(),
  fotoUri: z.string().optional().or(z.literal('')),
});
type FormData = z.infer<typeof schema>;

/* ===== Defaults ===== */
function makeDefaults(): FormData {
  const now = new Date();
  return {
    id: uid(),
    data: now,
    encarregados: '',
    tecnicoSeguranca: '',
    nomeLider: '',
    equipeAtuante: '',
    siteMina: '',
    ordemYss: '',
    ativoVale: '',
    tarefa: '',
    statusAtividade: 'Planejada',
    acompanhamento: '',
    intercorrencias: '',
    idProjeto: '',
    horarioDisponibilidade: now,
    horarioInicio: now,
    horarioFim: now,
    fotoUri: '',
  };
}

/* ===== Componente ===== */
export default function ExploreForm() {
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setFocus,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: makeDefaults(),
  });

  // ✅ hooks declarados uma única vez
  const [timePick, setTimePick] = useState<{
    field?: keyof FormData;
    show: boolean;
    mode: 'date' | 'time';
  }>({ show: false, mode: 'date' });

  const scrollRef = useRef<ScrollView>(null);

  // ===== onSubmit =====
  const onSubmit = async (data: FormData) => {
    try {
      // 1) Upload da foto (se houver)
      let foto_url: string | null = null;
      if (data.fotoUri) {
        const { bytes, mime } = await uriToBytes(data.fotoUri);
        const ext = mime === 'image/png' ? 'png' : 'jpg';
        const path = `cerberus/${data.id}-${Date.now()}.${ext}`;
        const up = await supabase.storage.from('fotos').upload(path, bytes, {
          contentType: mime,
          upsert: false,
        });
        if (up.error) throw up.error;
        const pub = supabase.storage.from('fotos').getPublicUrl(path);
        foto_url = pub.data.publicUrl;
      }

      // 2) Insert
      const { error } = await supabase.from('rdo_form').insert([
        {
          form_id: data.id,
          data: data.data.toISOString().slice(0, 10),

          encarregados: data.encarregados,
          tecnico_seguranca: data.tecnicoSeguranca,
          nome_lider: data.nomeLider,
          equipe_atuante: data.equipeAtuante,

          site_mina: data.siteMina,
          ordem_yss: data.ordemYss || null,
          ativo_vale: data.ativoVale,
          tarefa: data.tarefa,

          status_atividade: data.statusAtividade,
          acompanhamento: data.acompanhamento || null,
          intercorrencias: data.intercorrencias || null,

          id_projeto: data.idProjeto || null,

          horario_disponibilidade: data.horarioDisponibilidade.toISOString(),
          horario_inicio: data.horarioInicio.toISOString(),
          horario_fim: data.horarioFim.toISOString(),

          foto_url,
        },
      ]);
      if (error) throw error;

      Alert.alert('✅ Sucesso', 'Registro + foto salvos!', [
        {
          text: 'Ok',
          onPress: () => {
            reset(makeDefaults(), { keepErrors: false, keepDirty: false });
            setTimeout(() => {
              setFocus('encarregados');
              scrollRef.current?.scrollTo({ y: 0, animated: true });
            }, 50);
          },
        },
      ]);
    } catch (e: any) {
      Alert.alert('Erro ao salvar', e?.message ?? String(e));
    }
  };

  /* ===== Return ===== */
  return (
  <ParallaxScrollView
  headerBackgroundColor={{ light: '#D0D0D0', dark: '#ffbc03ff' }}
  style={{ flex: 1, backgroundColor: '#fcc101ff' }}              // cobre o container inteiro
  contentContainerStyle={{ flexGrow: 1, backgroundColor: '#fcc101ff' }} // cobre o conteúdo
  headerImage={
    <Image
      source={{ uri: "https://i.imgur.com/yazHIa7.png" }}
      style={{
        width: "100%",
        height: 250,
        resizeMode: "cover",
        alignSelf: "center",
      }}
    />
  }
>

      {/* Scroll para poder voltar ao topo */}
      <ScrollView
    ref={scrollRef}
    keyboardShouldPersistTaps="handled"
    style={{ flex: 1, backgroundColor: '#fcc101ff' }}                // uma única style
    contentContainerStyle={{ paddingBottom: 24, backgroundColor: '#fcc101ff' }}
  >
      <ThemedView style={[styles.titleContainer, { backgroundColor: 'transparent' }]}>
        <ThemedText type="title" style={{ fontFamily: Fonts.rounded }}>
          Preencha o formulário Abaixo
        </ThemedText>
        </ThemedView>


        <KeyboardAvoidingView behavior={Platform.select({ ios: 'padding', android: undefined })} style={{ gap: 14 }}>
          {/* ID */}
          <Field label="ID (gerado)">
            <Controller
              control={control}
              name="id"
              render={({ field: { value } }) => (
                <TextInput value={value} editable={false} style={[styles.input, { opacity: 0.7 }]} />
              )}
            />
          </Field>

          {/* Data */}
          <Field label="Data*" error={errors.data?.message as string}>
            <Controller
              control={control}
              name="data"
              render={({ field: { value } }) => (
                <DateRow
                  value={value}
                  label={formatDate(value)}
                  onPress={() => setTimePick({ field: 'data', show: true, mode: 'date' })}
                />
              )}
            />
          </Field>

          <InputText control={control} name="encarregados" label="Encarregados*" error={errors.encarregados?.message} placeholder="Nome(s) do(s) encarregado(s)" />
          <InputText control={control} name="tecnicoSeguranca" label="Técnico de Segurança*" error={errors.tecnicoSeguranca?.message} placeholder="Nome do TST" />
          <InputText control={control} name="nomeLider" label="Nome do Líder*" error={errors.nomeLider?.message} placeholder="Nome do líder" />
          <InputText control={control} name="equipeAtuante" label="Equipe atuante na atividade*" error={errors.equipeAtuante?.message} placeholder="Ex.: Equipe 03 - 1 líder + 3 montadores" />

          {/* Site/Mina */}
          <Field label="Site/Mina*" error={errors.siteMina?.message}>
            <Controller
              control={control}
              name="siteMina"
              render={({ field: { value, onChange } }) => (
                <View style={styles.pickerWrap}>
                  <Picker selectedValue={value} onValueChange={onChange}>
                    <Picker.Item label="Selecione..." value="" />
                    <Picker.Item label="Timbopeba" value="Timbopeba" />
                    <Picker.Item label="Fábrica Nova" value="Fábrica Nova" />
                    <Picker.Item label="Alegria" value="Alegria" />
                    <Picker.Item label="Fazendão" value="Fazendão" />
                    <Picker.Item label="Samarco" value="Samarco" />
                  </Picker>
                </View>
              )}
            />
          </Field>

          <InputText control={control} name="ordemYss" label="Ordem YSS" placeholder="Opcional" />
          <InputText control={control} name="ativoVale" label="Nome do Ativo VALE*" error={errors.ativoVale?.message} placeholder="Ex.: TC411 Tambor 08" />
          <InputText control={control} name="tarefa" label="Tarefa*" error={errors.tarefa?.message} placeholder="Descreva a tarefa" multiline />

          {/* Status */}
          <Field label="Status da atividade*" error={errors.statusAtividade?.message}>
            <Controller
              control={control}
              name="statusAtividade"
              render={({ field: { value, onChange } }) => (
                <View style={styles.pickerWrap}>
                  <Picker selectedValue={value} onValueChange={onChange}>
                    <Picker.Item label="Planejada" value="Planejada" />
                    <Picker.Item label="Em execução" value="Em execução" />
                    <Picker.Item label="Concluída" value="Concluída" />
                    <Picker.Item label="Interrompida" value="Interrompida" />
                  </Picker>
                </View>
              )}
            />
          </Field>

          <InputText control={control} name="acompanhamento" label="Acompanhamento da atividade" placeholder="Anotações de acompanhamento" multiline />
          <InputText control={control} name="intercorrencias" label="Intercorrências (se necessário)" placeholder="Descreva problemas/ocorrências" multiline />
          <InputText control={control} name="idProjeto" label="Nº Identificação do Projeto" placeholder="Código do projeto" />

          {/* Horários */}
          <Field label="Horário de disponibilidade*" error={errors.horarioDisponibilidade?.message as string}>
            <Controller
              control={control}
              name="horarioDisponibilidade"
              render={({ field: { value } }) => (
                <DateRow
                  value={value}
                  label={formatTime(value)}
                  onPress={() => setTimePick({ field: 'horarioDisponibilidade', show: true, mode: 'time' })}
                />
              )}
            />
          </Field>

          <Field label="Horário de início*" error={errors.horarioInicio?.message as string}>
            <Controller
              control={control}
              name="horarioInicio"
              render={({ field: { value } }) => (
                <DateRow
                  value={value}
                  label={formatTime(value)}
                  onPress={() => setTimePick({ field: 'horarioInicio', show: true, mode: 'time' })}
                />
              )}
            />
          </Field>

          <Field label="Horário de fim*" error={errors.horarioFim?.message as string}>
            <Controller
              control={control}
              name="horarioFim"
              render={({ field: { value } }) => (
                <DateRow
                  value={value}
                  label={formatTime(value)}
                  onPress={() => setTimePick({ field: 'horarioFim', show: true, mode: 'time' })}
                />
              )}
            />
          </Field>

          {/* Registro fotográfico */}
          <Field label="Registro fotográfico do andaime">
            <Controller
              control={control}
              name="fotoUri"
              render={({ field: { value } }) => (
                <View style={{ gap: 8 }}>
                  <ThemedText
                    onPress={async () => {
                      const uri = await pickImageAsync();
                      if (uri) setValue('fotoUri', uri);
                    }}
                    style={{
                      backgroundColor: '#000000ff',
                      color: '#ffffffff',
                      paddingVertical: 10,
                      textAlign: 'center',
                      borderRadius: 12,
                      fontWeight: '700',
                    }}
                  >
                    {value ? 'Trocar foto' : 'Selecionar foto'}
                  </ThemedText>

                  {!!value && (
                    <RNImage
                      source={{ uri: value }}
                      style={{ width: '100%', height: 180, borderRadius: 12 }}
                      resizeMode="cover"
                    />
                  )}
                </View>
              )}
            />
          </Field>

          <SubmitButton title={isSubmitting ? 'Enviando…' : 'Enviar'} onPress={handleSubmit(onSubmit)} disabled={isSubmitting} />

          <View style={{ height: 24 }} />
        </KeyboardAvoidingView>

        {/* Date/Time picker flutuante */}
        {timePick.show && (
          <Controller
            control={control}
            name={(timePick.field as any) ?? 'data'}
            render={({ field: { value, onChange } }) => (
              <DateTimePicker
                value={value as Date}
                mode={timePick.mode}
                is24Hour
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(_event: any, selectedDate?: Date) => {
                  setTimePick(s => ({ ...s, show: false }));
                  if (selectedDate) onChange(selectedDate);
                }}
              />
            )}
          />
        )}
      </ScrollView>
    </ParallaxScrollView>
  );
}

/* ===== Auxiliares de UI ===== */
function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <ThemedView style={{ gap: 6, backgroundColor: 'transparent' }}>
      <ThemedText style={{ fontWeight: '600' }}>{label}</ThemedText>
      {children}
      {!!error && <ThemedText style={{ color: 'tomato' }}>{error}</ThemedText>}
    </ThemedView>
  );
}

function InputText({
  control,
  name,
  label,
  placeholder,
  error,
  multiline,
}: {
  control: any;
  name: keyof FormData;
  label: string;
  placeholder?: string;
  error?: string;
  multiline?: boolean;
}) {
  return (
    <Field label={label} error={error}>
      <Controller
        control={control}
        name={name as any}
        render={({ field: { onChange, onBlur, value } }) => (
          <TextInput
            placeholder={placeholder}
            value={String(value ?? '')}
            onChangeText={onChange}
            onBlur={onBlur}
            multiline={!!multiline}
            style={[styles.input, multiline && { minHeight: 90, textAlignVertical: 'top' }]}
          />
        )}
      />
    </Field>
  );
}

function DateRow({ value, label, onPress }: { value: Date; label: string; onPress: () => void }) {
  return (
    <View style={[styles.input, { justifyContent: 'space-between', flexDirection: 'row', alignItems: 'center' }]}>
      <ThemedText>{label}</ThemedText>
      <ThemedText onPress={onPress} style={styles.linkBtn}>
        Alterar
      </ThemedText>
    </View>
  );
}

function SubmitButton({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  return (
    <View style={{ backgroundColor: '#000000ff', borderRadius: 12, alignItems: 'center', paddingVertical: 14 }}>
      <ThemedText
        onPress={disabled ? undefined : onPress}
        style={{ color: 'white', fontWeight: '700', textAlign: 'center', fontSize: 16, opacity: disabled ? 0.6 : 1 }}
      >
        {title}
      </ThemedText>
    </View>
  );
}

/* ===== Utils ===== */
function pad(n: number) {
  return n.toString().padStart(2, '0');
}
function formatDate(d: Date) {
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}
function formatTime(d: Date) {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/* ===== Styles ===== */
const styles = StyleSheet.create({
  headerImage: { color: '#000000ff', bottom: -90, left: -35, position: 'absolute' },
  titleContainer: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#000000ff', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: 'gray' },
  pickerWrap: { borderWidth: 1, borderColor: '#000000ff', borderRadius: 12, overflow: 'hidden', backgroundColor: 'white' },
  linkBtn: { color: '#000000ff', fontWeight: '700' },
});
