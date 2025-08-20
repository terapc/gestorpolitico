"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabaseClient";

interface Contato {
  id: string;
  empresa_id: string;
  nome: string;
  telefone?: string;
  email?: string;
  endereco?: string;
  cidade?: string;
  estado?: string;
  cep?: string;
  observacoes?: string;
  ativo: boolean;
  criado_em: string;
  atualizado_em: string;
}

interface UseContatosParams {
  empresaId: string | null;
  page?: number;
  pageSize?: number;
  filtroNome?: string;
  filtroEmail?: string;
  filtroTelefone?: string;
  filtroAtivo?: boolean | null;
}

export function useContatos({
  empresaId,
  page = 1,
  pageSize = 10,
  filtroNome = "",
  filtroEmail = "",
  filtroTelefone = "",
  filtroAtivo = null
}: UseContatosParams) {
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: ["contatos", empresaId, page, pageSize, filtroNome, filtroEmail, filtroTelefone, filtroAtivo],
    enabled: !!empresaId,
    queryFn: async () => {
      const offset = (page - 1) * pageSize;

      let query = supabase
        .from("contatos")
        .select("*", { count: "exact" })
        .eq("empresa_id", empresaId)
        .order("criado_em", { ascending: false })
        .range(offset, offset + pageSize - 1);

      // Aplicar filtros
      if (filtroNome.trim()) {
        query = query.ilike("nome", `%${filtroNome}%`);
      }

      if (filtroEmail.trim()) {
        query = query.ilike("email", `%${filtroEmail}%`);
      }

      if (filtroTelefone.trim()) {
        query = query.ilike("telefone", `%${filtroTelefone}%`);
      }

      if (filtroAtivo !== null) {
        query = query.eq("ativo", filtroAtivo);
      }

      const { data, count, error } = await query;
      if (error) throw error;

      return {
        rows: (data || []) as Contato[],
        total: count || 0
      };
    }
  });
}

export function useContato(id: string | null) {
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: ["contato", id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contatos")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as Contato;
    }
  });
}

export function useCreateContato() {
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (contato: Omit<Contato, "id" | "criado_em" | "atualizado_em">) => {
      const { data, error } = await supabase
        .from("contatos")
        .insert([contato])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contatos"] });
    }
  });
}

export function useUpdateContato() {
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...contato }: Partial<Contato> & { id: string }) => {
      const { data, error } = await supabase
        .from("contatos")
        .update(contato)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["contatos"] });
      queryClient.invalidateQueries({ queryKey: ["contato", variables.id] });
    }
  });
}

export function useDeleteContato() {
  const supabase = getSupabaseClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("contatos")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contatos"] });
    }
  });
}

// Hook para buscar contatos ativos apenas
export function useContatosAtivos(empresaId: string | null) {
  return useContatos({
    empresaId,
    filtroAtivo: true,
    pageSize: 1000 // Buscar todos os contatos ativos
  });
}

// Hook para buscar contatos para seleção (dropdown/combobox)
export function useContatosSelect(empresaId: string | null, filtro = "") {
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: ["contatos-select", empresaId, filtro],
    enabled: !!empresaId,
    queryFn: async () => {
      let query = supabase
        .from("contatos")
        .select("id, nome, telefone, email")
        .eq("empresa_id", empresaId)
        .eq("ativo", true)
        .order("nome", { ascending: true })
        .limit(50);

      if (filtro.trim()) {
        query = query.or(`nome.ilike.%${filtro}%,email.ilike.%${filtro}%,telefone.ilike.%${filtro}%`);
      }

      const { data, error } = await query;
      if (error) throw error;

      return (data || []) as Pick<Contato, "id" | "nome" | "telefone" | "email">[];
    }
  });
}