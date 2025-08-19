"use client";

import { useQuery } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { useAuth } from "@/hooks/useAuth";

export type Empresa = { id: string; nome: string };

export function useEmpresasDoUsuario() {
  const { user } = useAuth();
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: ["empresas", user?.id],
    enabled: !!user?.id,
    queryFn: async function (): Promise<Empresa[]> {
      const { data, error } = await supabase
        .from("usuarios_empresas")
        .select("empresa_id, empresas ( id, nome )")
        .eq("usuario_id", user!.id);

      if (error) throw error;
      const rows = (data ?? []) as Array<{ empresa_id: string; empresas: { id: string; nome: string } | null }>;
      return rows.map(function (r) { return { id: r.empresas?.id || r.empresa_id, nome: r.empresas?.nome || "" }; });
    }
  });
}