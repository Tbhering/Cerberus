// app/(tabs)/forms/Forms.tsx
import React, { useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  View,
  Image,
  Image as RNImage,
  ViewProps
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Fonts } from '@/constants/theme';
import { supabase } from '@/lib/supabase';

// Re-exports do barrel (./index.ts)
import {
  styles,
  COLORS,
  schema,
  makeDefaults,
  type FormData,
  pickImageAsync,
  uriToBytes,
  fmt,
  Field,
  InputText,
  DateRow,
  SubmitButton,
} from '@/src/forms'; // <- barrel da própria pasta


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

  const [timePick, setTimePick] = useState<{
    field?: keyof FormData;
    show: boolean;
    mode: 'date' | 'time';
  }>({ show: false, mode: 'date' });

  const scrollRef = useRef<ScrollView>(null);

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

  return (
  <View style={styles.root}>  {/* pinta a tela inteira */}
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#ffffffff', dark: '#ffbc03ff' }}
      headerImage={
        <Image
          source={{ uri: 'https://i.imgur.com/yazHIa7.png' }}
          style={styles.headerImage}
          resizeMode="cover"
        />
      }
    >
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Título */}
        <ThemedView style={styles.titleContainer}>
          <ThemedText
            type="title"
            style={{ fontFamily: Fonts.rounded, color: COLORS.textOnBrand }}
          >
            Preencha o formulário Abaixo
          </ThemedText>
        </ThemedView>

        <KeyboardAvoidingView
          behavior={Platform.select({ ios: 'padding', android: undefined })}
          style={styles.formGap}
        >
          {/* ID */}
          <Field label="ID (gerado)">
            <Controller
              control={control}
              name="id"
              render={({ field: { value } }) => (
                <TextInput value={value} editable={false} style={[styles.input, styles.inputDisabled]} />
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
                  label={<ThemedText style={{ color: '#111', fontSize: 16 }}>{fmt.date(value)}</ThemedText>}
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
                <View style={[styles.input, { padding: 0 }]}> 
        <Picker
          selectedValue={value}
          onValueChange={onChange}
          style={{
            color: COLORS.textOnBrand,   // cor do texto
            backgroundColor: COLORS.inputBg, // mesmo fundo dos outros inputs
          }}
          dropdownIconColor={COLORS.textOnBrand} // seta também fica no mesmo tom
        >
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
                  <Picker
                    selectedValue={value}
                    onValueChange={onChange}
                    style={{
                      color: COLORS.textOnBrand,   // cor do texto
                      backgroundColor: COLORS.inputBg, // mesmo fundo dos outros inputs
                    }}
                    dropdownIconColor={COLORS.textOnBrand} // seta também fica no mesmo tom
                  >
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
                  label={<ThemedText style={{ color: '#111', fontSize: 16 }}>{fmt.time(value)}</ThemedText>}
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
                    label={<ThemedText style={{ color: '#111', fontSize: 16 }}>{fmt.time(value)}</ThemedText>}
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
                    label={<ThemedText style={{ color: '#111', fontSize: 16 }}>{fmt.time(value)}</ThemedText>}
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
                <View style={styles.photoBlock}>
                  <ThemedText
                    onPress={async () => {
                      const uri = await pickImageAsync();
                      if (uri) setValue('fotoUri', uri);
                    }}
                    style={styles.photoBtn}
                  >
                    {value ? 'Trocar foto' : 'Selecionar foto'}
                  </ThemedText>

                  {!!value && (
                    <RNImage source={{ uri: value }} style={styles.photoPreview} resizeMode="cover" />
                  )}
                </View>
              )}
            />
          </Field>

          <SubmitButton
            title={<ThemedText style={{ color: isSubmitting ? '#fff' : '#111', fontWeight: '900' }}>
              {isSubmitting ? 'Enviando…' : 'Enviar'}
            </ThemedText>}
            onPress={handleSubmit(onSubmit)}
            disabled={isSubmitting}
          />

          <View style={styles.bottomSpacer} />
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
  </View>
);
}