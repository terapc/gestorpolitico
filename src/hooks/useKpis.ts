"use client";

import { useQuery } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabaseClient";

type Kpis = {
  total_contatos: number;
  total_atendimentos: number;
  agenda_hoje: number;
};

export function useKpis(empresaId: string | null) {
  const supabase = getSupabaseClient();

  return useQuery<Kpis>({
    queryKey: ["kpis", empresaId],
    enabled: !!empresaId,
    queryFn: async () => {
      const [{ data: contatos, error: e1 }, { data: atend, error: e2 }, { data: agenda, error: e3 }] =
        await Promise.all([
          supabase.from("contatos").select("id", { count: "exact", head: true }).eq("empresa_id", empresaId),
          supabase.from("atendimentos").select("id", { count: "exact", head: true }).eq("empresa_id", empresaId),
          supabase
            .from("agenda")
            .select("id", { count: "exact", head: true })
            .eq("empresa_id", empresaId)
            .gte("inicio", new Date().toISOString().slice(0, 10) + "T00:00:00Z")
            .lte("fim", new Date().toISOString().slice(0, 10) + "T23:59:59Z"),
        ]);

      if (e1) throw e1;
      if (e2) throw e2;
      if (e3) throw e3;

      return {
        total_contatos: contatos?.length ? contatos.length : (contatos as any)?.count ?? 0,
        total_atendimentos: atend?.length ? atend.length : (atend as any)?.count ?? 0,
        agenda_hoje: agenda?.length ? agenda.length : (agenda as any)?.count ?? 0,
      };
    },
  });
}
