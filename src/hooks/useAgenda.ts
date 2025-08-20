"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabaseClient";

interface EventoAgenda {
  id: string;
  empresa_id: string;
  usuario_id: string;
  contato_id?: string;
  titulo: string;
  descricao?: string;
  data_inicio: string;
  data_fim: string;
  local?: string;
  tipo: string;
  status: string;
  cor?: string;
  lembrete_minutos?: number;
  criado_em: string;
  atualizado_em: string;
  // Relacionamentos
  contatos?: {
    id: string;
    nome: string;
    telefone?: string;
    email?: string;
  };
  usuarios?: {
    id: string;
    nome: string;
  };
}

interface UseAgendaParams {
  empresaId: string | null;
  dataInicio?: string;
  dataFim?: string;
  filtroTitulo?: string;
  filtroTipo?: string;
  filtroStatus?: string;
  usuarioId?: string;
}

export function useAgenda({
  empresaId,
  dataInicio,
  dataFim,
  filtroTitulo = "",
  filtroTipo = "",
  filtroStatus = "",
  usuarioId
}: UseAgendaParams) {
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: ["agenda", empresaId, dataInicio, dataFim, filtroTitulo, filtroTipo, filtroStatus, usuarioId],
    enabled: !!empresaId,
    queryFn: async () => {
      let query = supabase
        .from("agenda")
        .select(`
          id,
          empresa_id,
          usuario_id,
          contato_id,
          titulo,
          descricao,
          data_inicio,
          data_fim,
          local,
          tipo,
          status,
          cor,
          lembrete_minutos,
          criado_em,
          atualizado_em,
          contatos:contato_id(
            id,
            nome,
            telefone,
            email
          ),
          usuarios:usuario_id(
            id,
            nome
          )
        `)
        .eq("empresa_id", empresaId)
        .order("data_inicio", { ascending: true });

      // Aplicar filtros
      if (dataInicio) {
        query = query.gte("data_inicio", dataInicio);
      }

      if (dataFim) {
        query = query.lte("data_fim", dataFim);
      }

      if (filtroTitulo.trim()) {
        query = query.ilike("titulo", `%${filtroTitulo}%`);
      }

      if (filtroTipo) {
        query = query.eq("tipo", filtroTipo);
      }

      if (filtroStatus) {
        query = query.eq("status", filtroStatus);
      }

      if (usuarioId) {
        query = query.eq("usuario_id", usuarioId);
      }

      const { data, error } = await query;
      if (error) throw error;

      return (data || []) as EventoAgenda[];
    }
  });
}

export function useEventoAgenda(id: string | null) {
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: ["evento-agenda", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("agenda")
        .select(`
          *,
          contatos:contato_id(
            id,
            nome,
            telefone,
            email
          ),
          usuarios:usuario_id(
            id,
            nome
          )
        `)
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as EventoAgenda;
    }
  });
}

export function useCreateEventoAgenda() {
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (evento: Omit<EventoAgenda, "id" | "criado_em" | "atualizado_em">) => {
      const { data, error } = await supabase
        .from("agenda")
        .insert([evento])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agenda"] });
    }
  });
}

export function useUpdateEventoAgenda() {
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...evento }: Partial<EventoAgenda> & { id: string }) => {
      const { data, error } = await supabase
        .from("agenda")
        .update(evento)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["agenda"] });
      queryClient.invalidateQueries({ queryKey: ["evento-agenda", variables.id] });
    }
  });
}

export function useDeleteEventoAgenda() {
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("agenda")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agenda"] });
    }
  });
}

// Hook para buscar eventos do dia
export function useEventosHoje(empresaId: string | null) {
  const hoje = new Date().toISOString().split('T')[0];
  
  return useAgenda({
    empresaId,
    dataInicio: hoje,
    dataFim: hoje
  });
}

// Hook para buscar eventos da semana
export function useEventosSemana(empresaId: string | null) {
  const hoje = new Date();
  const inicioSemana = new Date(hoje.setDate(hoje.getDate() - hoje.getDay()));
  const fimSemana = new Date(hoje.setDate(hoje.getDate() - hoje.getDay() + 6));
  
  return useAgenda({
    empresaId,
    dataInicio: inicioSemana.toISOString().split('T')[0],
    dataFim: fimSemana.toISOString().split('T')[0]
  });
}