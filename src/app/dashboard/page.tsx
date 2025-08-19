"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { useEmpresa } from "@/hooks/useEmpresa";

type Metrics = { contatos: number; campanhas: number };

export default function DashboardPage() {
  const { empresaId, empresas } = useEmpresa();
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!empresaId) {
      setMetrics(null);
      return;
    }
    setLoading(true);
    setErr(null);

    try {
      // Usar GET com select mínimo + range(0,0) para obter 'count' sem HEAD
      const [c1, c2] = await Promise.all([
        supabase
          .from("contatos")
          .select("id", { count: "exact" })
          .eq("empresa_id", empresaId)
          .range(0, 0),
        supabase
          .from("campanhas")
          .select("id", { count: "exact" })
          .eq("empresa_id", empresaId)
          .range(0, 0),
      ]);

      if (c1.error) throw new Error(`contatos: ${c1.error.message || c1.error.code}`);
      // Se campanhas ainda não existir, ignore (vira 0). Qualquer outro erro exibe.
      if (c2.error && c2.error.code !== "42P01") {
        throw new Error(`campanhas: ${c2.error.message || c2.error.code}`);
      }

      setMetrics({
        contatos: c1.count ?? 0,
        campanhas: c2.count ?? 0,
      });
    } catch (e: any) {
      console.error("[Dashboard] load error:", e);
      setErr(e?.message ?? "Falha ao carregar");
    } finally {
      setLoading(false);
    }
  }, [empresaId]);

  useEffect(() => {
    void load();
  }, [load]);

  const empresaNome = empresas.find((e) => e.id === empresaId)?.nome ?? "—";

  return (
    <main className="p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <div className="text-sm">
        Empresa ativa: <span className="font-medium">{empresaNome}</span>
      </div>

      {err ? (
        <div className="rounded border border-red-200 bg-red-50 p-4 text-red-700">
          Erro ao buscar dados do dashboard.{" "}
          <button className="underline" onClick={() => load()}>
            Tentar novamente
          </button>
          <pre className="mt-2 text-xs opacity-70 whitespace-pre-wrap">{err}</pre>
        </div>
      ) : loading || !metrics ? (
        <div className="text-muted-foreground">Carregando métricas…</div>
      ) : (
        <ul className="list-disc pl-6 text-sm">
          <li>
            Contatos: <b>{metrics.contatos}</b>
          </li>
          <li>
            Campanhas: <b>{metrics.campanhas}</b>
          </li>
        </ul>
      )}

      <Link href="/contatos" className="underline">
        Ir para contatos
      </Link>
    </main>
  );
}