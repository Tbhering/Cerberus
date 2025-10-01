import { z } from 'zod';

export const schema = z.object({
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
export type FormData = z.infer<typeof schema>;

export function makeDefaults(): FormData {
  const now = new Date();
  return {
    id: `CER-${Math.random().toString(16).slice(2, 8).toUpperCase()}`,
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
