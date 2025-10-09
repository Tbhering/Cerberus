import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { View, ImageBackground, Image, ScrollView, RefreshControl, TextInput, TouchableOpacity } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { IconSymbol } from '@/components/ui/icon-symbol';
import ParallaxScrollView from '@/components/parallax-scroll-view';

/* ===== Tipos ===== */
type Row = {
  id: number;
  form_id: string;
  data: string;            // YYYY-MM-DD
  site_mina: string | null;
  status_atividade: string;
  tarefa: string | null;
  foto_url: string | null;
  created_at: string;
};

/* ===== Página ===== */
export default function HomeDashboard() {
  const router = useRouter();

  // filtros & busca
  const [q, setQ] = useState('');
  const [site, setSite] = useState<string | ''>('');
  const [status, setStatus] = useState<string | ''>('');

  // lista
  const [rows, setRows] = useState<Row[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const PAGE_SIZE = 20;

  const buildQuery = useCallback(() => {
    let qy = supabase
      .from('rdo_form')
      .select('id,form_id,data,site_mina,status_atividade,tarefa,foto_url,created_at')
      .order('created_at', { ascending: false });

    if (q.trim()) qy = qy.or(`form_id.ilike.%${q}%,tarefa.ilike.%${q}%`);
    if (site) qy = qy.eq('site_mina', site);
    if (status) qy = qy.eq('status_atividade', status);

    return qy;
  }, [q, site, status]);

  const fetchPage = useCallback(async (pageNum: number) => {
    setLoading(true);
    const from = pageNum * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    const { data, error } = await buildQuery().range(from, to);
    setLoading(false);
    if (error) return;
    setHasMore((data?.length ?? 0) === PAGE_SIZE);
    if (pageNum === 0) setRows(data || []);
    else setRows(prev => [...prev, ...(data || [])]);
  }, [buildQuery]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    setPage(0);
    await fetchPage(0);     // 👈 sem KPIs
    setRefreshing(false);
  }, [fetchPage]);

  useEffect(() => { refresh(); }, []);                      // primeira carga
  useEffect(() => { setPage(0); fetchPage(0); }, [q, site, status]); // ao filtrar/buscar

  return (
    <View style={{ flex: 1, backgroundColor: '#ffbc03' }}>
      <ParallaxScrollView
        headerBackgroundColor={{ light: '#D0D0D0', dark: '#ffbc03ff' }}
        headerImage={
          <Image
            source={{ uri: 'https://i.imgur.com/yazHIa7.png' }} // logo Pignus
            style={{ width: '100%', height: 250, resizeMode: 'cover', alignSelf: 'center' }}
          />
        }
      >
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
          keyboardShouldPersistTaps="handled"
        >
          {/* Cabeçalho simples */}
          <ThemedText type="title" style={{ fontWeight: '800' }}>
            Lançamentos RDO
          </ThemedText>

          {/* Busca + ação novo */}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={q}
              onChangeText={setQ}
              placeholder="Buscar por ID ou tarefa…"
              placeholderTextColor="#555"
              style={{
                flex: 1,
                backgroundColor: '#f3f3f3',
                borderRadius: 12,
                paddingHorizontal: 12,
                paddingVertical: 10,
                borderWidth: 1,
                borderColor: '#e1a800',
              }}
            />
            
          </View>

          {/* (Opcional) Filtros rápidos com pills – deixe se quiser */}
          {/* 
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pill onPress={() => setSite('')} active={site===''}>Todos os sites</Pill>
            <Pill onPress={() => setSite('Timbopeba')} active={site==='Timbopeba'}>Timbopeba</Pill>
            <Pill onPress={() => setSite('Fábrica Nova')} active={site==='Fábrica Nova'}>Fábrica Nova</Pill>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pill onPress={() => setStatus('')} active={status===''}>Todos status</Pill>
            <Pill onPress={() => setStatus('Planejada')} active={status==='Planejada'}>Planejada</Pill>
            <Pill onPress={() => setStatus('Em execução')} active={status==='Em execução'}>Em execução</Pill>
            <Pill onPress={() => setStatus('Concluída')} active={status==='Concluída'}>Concluída</Pill>
          </View>
          */}

          {/* Lista */}
          <View style={{ gap: 8 }}>
            {rows.map((r) => (
              <RowCard key={r.id} row={r} onOpen={() => { /* navegar para detalhe (futuro) */ }} />
            ))}
          </View>

          {/* Paginação */}
          {hasMore && !loading && (
            <TouchableOpacity
              onPress={() => { const p = page + 1; setPage(p); fetchPage(p); }}
              style={{ backgroundColor: '#111', borderRadius: 12, paddingVertical: 12, alignItems: 'center', marginTop: 8 }}
            >
              <ThemedText style={{ color: '#fff', fontWeight: '800' }}>Carregar mais</ThemedText>
            </TouchableOpacity>
          )}
          {loading && <ThemedText style={{ textAlign: 'center', opacity: 0.8 }}>Carregando…</ThemedText>}
        </ScrollView>
      </ParallaxScrollView>
    </View>
  );
}

/* ===== Componentes auxiliares ===== */

function RowCard({ row, onOpen }: { row: Row; onOpen: () => void }) {
  const dataBR = useMemo(() => {
    const d = new Date(row.data);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${d.getFullYear()}`;
  }, [row.data]);

  const hasPhoto = !!row.foto_url;

  return (
    <TouchableOpacity
      onPress={onOpen}
      activeOpacity={0.9}
      style={{
        backgroundColor: '#121212',
        borderRadius: 14,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#2a2a2a',
      }}
    >
      {hasPhoto ? (
        <ImageBackground source={{ uri: row.foto_url! }} style={{ height: 170, justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: 'rgba(0,0,0,0.35)', padding: 12 }}>
            <ThemedText style={{ color: '#fff', fontWeight: '800' }}>
              {row.tarefa || 'Sem descrição'}
            </ThemedText>
            <ThemedText style={{ color: '#dcdcdc', opacity: 0.9, marginTop: 2 }}>
              {row.site_mina || '—'}
            </ThemedText>
          </View>
        </ImageBackground>
      ) : (
        <View style={{ height: 70, backgroundColor: '#1c1c1c', paddingHorizontal: 12, justifyContent: 'center' }}>
          <ThemedText style={{ color: '#fff', fontWeight: '800' }}>
            {row.tarefa || 'Sem descrição'}
          </ThemedText>
          <ThemedText style={{ color: '#c9c9c9', marginTop: 2 }}>
            {row.site_mina || '—'}
          </ThemedText>
        </View>
      )}

      <View style={{ padding: 12, gap: 8 }}>
        <ThemedText style={{ color: '#fff', fontWeight: '900' }}>
          {row.form_id} • {row.site_mina || '—'}
        </ThemedText>

        <ThemedText style={{ color: '#fff', fontSize: 22, fontWeight: '800', marginTop: 2 }}>
          {dataBR}
        </ThemedText>

        {row.tarefa ? <ThemedText style={{ color: '#c9c9c9' }}>{row.tarefa}</ThemedText> : null}

        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 4 }}>
          <Badge tone="neutral">{row.status_atividade}</Badge>
          {hasPhoto && <Badge tone="ok">com foto</Badge>}
        </View>
      </View>
    </TouchableOpacity>
  );
}

function Badge({ children, tone = 'neutral' }:{ children: React.ReactNode; tone?: 'neutral' | 'ok' }) {
  const cfg = tone === 'ok'
    ? { bg: '#e6f4ea', fg: '#137333', brd: '#cde9d6' }
    : { bg: '#efefef', fg: '#222', brd: '#e5e5e5' };
  return (
    <View style={{ backgroundColor: cfg.bg, borderColor: cfg.brd, borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 }}>
      <ThemedText style={{ color: cfg.fg, fontWeight: '700' }}>{children}</ThemedText>
    </View>
  );
}
