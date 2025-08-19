"use client";

import { useQuery } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabaseClient";

export function useContatosPaginados(
  empresaId: string | null,
  page: number,
  pageSize: number,
  filtroNome: string
) {
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: ["contatos", empresaId, page, pageSize, filtroNome],
    enabled: !!empresaId,
    queryFn: async function () {
      const offset = (page - 1) * pageSize;

      let q = supabase
        .from("contatos")
        .select("id,nome,telefone,email,criado_em", { count: "exact" })
        .eq("empresa_id", empresaId)
        .order("criado_em", { ascending: false })
        .range(offset, offset + pageSize - 1);

      if (filtroNome && filtroNome.trim() !== "") {
        q = q.ilike("nome", "%" + filtroNome + "%");
      }

      const { data, count, error } = await q;
      if (error) throw error;
      return { rows: data || [], total: count || 0 };
    },
  });
}
