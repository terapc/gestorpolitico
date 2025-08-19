"use client";
import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
type Empresa = { id: string; nome?: string | null };
type EmpresaCtxValue = {
  empresaId: string | null;
  setEmpresaId: (id: string | null) => void;
  empresas: Empresa[];
  loading: boolean;
  refresh: () => Promise<void>;
  selecionar: (id: string) => void;
  limparSelecao: () => void;
};
const EmpresaCtx = createContext<EmpresaCtxValue | null>(null);
export function EmpresaProvider({ children }: { children: React.ReactNode }) {
  const [empresaId, setEmpresaIdState] = useState<string | null>(null);
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  useEffect(() => {
    let mounted = true;
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (!mounted) return;
      setUserId(data.user?.id ?? null);
    })();
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      setUserId(session?.user?.id ?? null);
    });
    return () => { sub.subscription.unsubscribe(); mounted = false; };
  }, []);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem("empresa_id");
    if (stored) setEmpresaIdState(stored);
  }, []);
  const setEmpresaId = useCallback((id: string | null) => {
    setEmpresaIdState(id);
    if (typeof window !== "undefined") {
      if (id) localStorage.setItem("empresa_id", id);
      else localStorage.removeItem("empresa_id");
    }
  }, []);
  const selecionar = useCallback((id: string) => { setEmpresaId(id); }, [setEmpresaId]);
  const limparSelecao = useCallback(() => { setEmpresaId(null); }, [setEmpresaId]);
  const refresh = useCallback(async () => {
    if (!userId) { setEmpresas([]); return; }
    setLoading(true);
    try {
      const { data: vincs, error: e1 } = await supabase
        .from("usuarios_empresas")
        .select("empresa_id")
        .eq("usuario_id", userId);
      if (e1) throw e1;
      const ids = Array.from(new Set((vincs ?? []).map(v => v.empresa_id).filter(Boolean))) as string[];
      if (ids.length === 0) { setEmpresas([]); setEmpresaId(null); return; }
      const { data: emps, error: e2 } = await supabase
        .from("empresas")
        .select("id,nome")
        .in("id", ids);
      if (e2) throw e2;
      setEmpresas((emps ?? []) as Empresa[]);
      if (!empresaId || !ids.includes(empresaId)) setEmpresaId(ids[0] ?? null);
    } finally {
      setLoading(false);
    }
  }, [userId, empresaId, setEmpresaId]);
  useEffect(() => { void refresh(); }, [refresh]);
  const value = useMemo(() => ({
    empresaId, setEmpresaId, empresas, loading, refresh, selecionar, limparSelecao
  }), [empresaId, setEmpresaId, empresas, loading, refresh, selecionar, limparSelecao]);
  return <EmpresaCtx.Provider value={value}>{children}</EmpresaCtx.Provider>;
}
export function useEmpresa() {
  const ctx = useContext(EmpresaCtx);
  if (!ctx) throw new Error("useEmpresa deve ser usado dentro de <EmpresaProvider>");
  return ctx;
}