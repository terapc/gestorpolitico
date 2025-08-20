"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabaseClient";

interface Atendimento {
  id: string;
  contato_id: string;
  usuario_id: string;
  empresa_id: string;
  tipo: string;
  assunto: string;
  descricao?: string;
  data_atendimento: string;
  status: string;
  observacoes?: string;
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

interface UseAtendimentosParams {
  empresaId: string | null;
  page?: number;
  pageSize?: number;
  filtroAssunto?: string;
  filtroStatus?: string;
  filtroTipo?: string;
  dataInicio?: string;
  dataFim?: string;
}

export function useAtendimentos({
  empresaId,
  page = 1,
  pageSize = 10,
  filtroAssunto = "",
  filtroStatus = "",
  filtroTipo = "",
  dataInicio = "",
  dataFim = ""
}: UseAtendimentosParams) {
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: ["atendimentos", empresaId, page, pageSize, filtroAssunto, filtroStatus, filtroTipo, dataInicio, dataFim],
    enabled: !!empresaId,
    queryFn: async () => {
      const offset = (page - 1) * pageSize;

      let query = supabase
        .from("atendimentos")
        .select(`
          id,
          contato_id,
          usuario_id,
          empresa_id,
          tipo,
          assunto,
          descricao,
          data_atendimento,
          status,
          observacoes,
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
        `, { count: "exact" })
        .eq("empresa_id", empresaId)
        .order("data_atendimento", { ascending: false })
        .range(offset, offset + pageSize - 1);

      // Aplicar filtros
      if (filtroAssunto.trim()) {
        query = query.ilike("assunto", `%${filtroAssunto}%`);
      }

      if (filtroStatus) {
        query = query.eq("status", filtroStatus);
      }

      if (filtroTipo) {
        query = query.eq("tipo", filtroTipo);
      }

      if (dataInicio) {
        query = query.gte("data_atendimento", dataInicio);
      }

      if (dataFim) {
        query = query.lte("data_atendimento", dataFim);
      }

      const { data, count, error } = await query;
      if (error) throw error;

      return {
        rows: (data || []) as Atendimento[],
        total: count || 0
      };
    }
  });
}

export function useAtendimento(id: string | null) {
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: ["atendimento", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("atendimentos")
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
      return data as Atendimento;
    }
  });
}

export function useCreateAtendimento() {
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (atendimento: Omit<Atendimento, "id" | "criado_em" | "atualizado_em">) => {
      const { data, error } = await supabase
        .from("atendimentos")
        .insert([atendimento])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["atendimentos"] });
    }
  });
}

export function useUpdateAtendimento() {
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...atendimento }: Partial<Atendimento> & { id: string }) => {
      const { data, error } = await supabase
        .from("atendimentos")
        .update(atendimento)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["atendimentos"] });
      queryClient.invalidateQueries({ queryKey: ["atendimento", variables.id] });
    }
  });
}

export function useDeleteAtendimento() {
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("atendimentos")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["atendimentos"] });
    }
  });
}