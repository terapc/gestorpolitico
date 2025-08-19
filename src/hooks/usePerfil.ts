"use client";

import { useQuery } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { useAuth } from "@/hooks/useAuth";

type PerfilInfo = { isSuperAdmin: boolean; perfilNome: string } | null;

export function usePerfil(empresaId: string | null) {
  const { user } = useAuth();
  const supabase = getSupabaseClient();

  return useQuery<PerfilInfo>({
    queryKey: ["perfil", user?.id, empresaId],
    enabled: !!user?.id && !!empresaId,
    queryFn: async function () {
      try {
        const { data, error } = await supabase
          .from("usuarios_sistema")
          .select("superadmin, perfil_id, perfis_acesso ( id, nome )")
          .eq("usuario_id", user!.id)
          .eq("empresa_id", empresaId)
          .limit(1)
          .maybeSingle();

        if (error) throw error;

        const isSuperAdmin = !!(data as any)?.superadmin;
        const perfilNome = (data as any)?.perfis_acesso?.nome || "";
        return { isSuperAdmin, perfilNome };
      } catch (err: any) {
        // Se a tabela não existir, apenas retorne null para cair no fluxo por membership
        const msg = String(err?.message || "");
        if (err?.code === "42P01" || /relation .* does not exist/i.test(msg)) {
          return null;
        }
        throw err;
      }
    },
  });
}
