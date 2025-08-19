# apply_patch.ps1
$ErrorActionPreference = "Stop"
$root = "X:\gestor-saas\app"

function Backup-File($path) {
  if (Test-Path $path) {
    $stamp = Get-Date -Format "yyyyMMdd_HHmmss"
    Copy-Item $path "$path.bak.$stamp" -Force
  }
}

function Write-Text($path, $content) {
  $dir = Split-Path $path -Parent
  if (!(Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
  Set-Content -Path $path -Value $content -Encoding UTF8 -NoNewline
}

# --- 1) Atualiza tsconfig.json (só adiciona "paths" mantendo seu arquivo)
$tsconfigPath = Join-Path $root "tsconfig.json"
if (!(Test-Path $tsconfigPath)) { throw "tsconfig.json não encontrado em $root" }
Backup-File $tsconfigPath

# Lê JSON e injeta paths @/*
$ts = Get-Content $tsconfigPath -Raw | ConvertFrom-Json
if (-not $ts.compilerOptions) { $ts | Add-Member -NotePropertyName compilerOptions -NotePropertyValue (@{}) }
if (-not $ts.compilerOptions.baseUrl) { $ts.compilerOptions.baseUrl = "./" }
if (-not $ts.compilerOptions.paths) { $ts.compilerOptions | Add-Member -NotePropertyName paths -NotePropertyValue (@{}) }
$ts.compilerOptions.paths."@/*" = @("src/*")

# Regrava tsconfig
($ts | ConvertTo-Json -Depth 20) | Set-Content -Path $tsconfigPath -Encoding UTF8

# --- 2) Arquivos do projeto (com imports via "@/")
# 2.1 lib/supabaseClient.ts
Write-Text (Join-Path $root "src\lib\supabaseClient.ts") @"
"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/** Client único do Supabase para o frontend. */
export function getSupabaseClient(): SupabaseClient {
  if (!client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anon) throw new Error("Env do Supabase ausentes.");
    client = createClient(url, anon, { auth: { persistSession: true, autoRefreshToken: true } });
  }
  return client;
}
"@

# 2.2 hooks/useAuth.tsx
Write-Text (Join-Path $root "src\hooks\useAuth.tsx") @"
"use client";

import { createContext, useContext, useEffect, useState, type PropsWithChildren } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabaseClient } from "@/lib/supabaseClient";

type AuthCtx = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider(props: PropsWithChildren<{}>) {
  const supabase = getSupabaseClient();
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(function () {
    let mounted = true;
    supabase.auth.getSession().then(function ({ data }) {
      if (!mounted) return;
      setSession(data.session ?? null);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange(function (_ev, s) { setSession(s ?? null); });
    return function () { sub.subscription.unsubscribe(); mounted = false; };
  }, [supabase]);

  async function signInWithPassword(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }
  async function signOut() { await supabase.auth.signOut(); }

  const value: AuthCtx = { session, user: session?.user ?? null, loading, signInWithPassword, signOut };
  return <Ctx.Provider value={value}>{props.children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAuth deve ser usado dentro de AuthProvider");
  return ctx;
}
"@

# 2.3 hooks/useEmpresasDoUsuario.ts
Write-Text (Join-Path $root "src\hooks\useEmpresasDoUsuario.ts") @"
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
"@

# 2.4 hooks/usePerfil.ts (RBAC)
Write-Text (Join-Path $root "src\hooks\usePerfil.ts") @"
"use client";

import { useQuery } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { useAuth } from "@/hooks/useAuth";

export function usePerfil(empresaId: string | null) {
  const { user } = useAuth();
  const supabase = getSupabaseClient();

  return useQuery({
    queryKey: ["perfil", user?.id, empresaId],
    enabled: !!user?.id && !!empresaId,
    queryFn: async function () {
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
    }
  });
}
"@

# 2.5 components/auth/Guard.tsx
Write-Text (Join-Path $root "src\components\auth\Guard.tsx") @"
"use client";
import { type PropsWithChildren } from "react";
export default function Guard(props: PropsWithChildren<{ allow: boolean; fallback?: JSX.Element }>) {
  if (!props.allow) { return props.fallback || <div className="p-6 text-red-600">Acesso negado.</div>; }
  return <>{props.children}</>;
}
"@

# 2.6 app/providers.tsx (AuthProvider + React Query)
Write-Text (Join-Path $root "src\app\providers.tsx") @"
"use client";

import { useState, type PropsWithChildren } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "@/hooks/useAuth";

export default function Providers(props: PropsWithChildren<{}>) {
  const [queryClient] = useState(function () {
    return new QueryClient({ defaultOptions: { queries: { staleTime: 30000, refetchOnWindowFocus: false } } });
  });
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{props.children}</AuthProvider>
    </QueryClientProvider>
  );
}
"@

# 2.7 app/layout.tsx
Write-Text (Join-Path $root "src\app\layout.tsx") @"
import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "Gestor Político SaaS",
  description: "Plataforma multi-tenant para gestão política"
};

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <Providers>{props.children}</Providers>
      </body>
    </html>
  );
}
"@

# 2.8 app/page.tsx (redirect '/')
Write-Text (Join-Path $root "src\app\page.tsx") @"
import { redirect } from "next/navigation";
export default function Home() { redirect("/login"); }
"@

# 2.9 app/login/page.tsx
Write-Text (Join-Path $root "src\app\login\page.tsx") @"
"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function LoginPage() {
  const router = useRouter();
  const { signInWithPassword, loading, session } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null); setSubmitting(true);
    try {
      await signInWithPassword(email, senha);
      router.push("/selecionar-empresa");
    } catch (err: any) {
      setErro(err?.message || "Falha ao autenticar.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!loading && session) { router.replace("/selecionar-empresa"); return null; }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4 border p-6 rounded-lg">
        <h1 className="text-xl font-semibold">Entrar</h1>
        <input className="w-full border rounded p-2" placeholder="E-mail"
               value={email} onChange={function (e) { setEmail(e.target.value); }} />
        <input className="w-full border rounded p-2" placeholder="Senha" type="password"
               value={senha} onChange={function (e) { setSenha(e.target.value); }} />
        {erro ? <p className="text-red-600 text-sm">{erro}</p> : null}
        <button className="w-full bg-black text-white rounded p-2" disabled={submitting}>
          {submitting ? "Entrando..." : "Continuar"}
        </button>
      </form>
    </main>
  );
}
"@

# 2.10 app/selecionar-empresa/page.tsx
Write-Text (Join-Path $root "src\app\selecionar-empresa\page.tsx") @"
"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useEmpresasDoUsuario } from "@/hooks/useEmpresasDoUsuario";

export default function SelecionarEmpresaPage() {
  const router = useRouter();
  const { data, isLoading, error } = useEmpresasDoUsuario();

  useEffect(function () {
    if (!isLoading && data && data.length === 1) {
      localStorage.setItem("empresa_id", data[0].id);
      router.replace("/dashboard");
    }
  }, [isLoading, data, router]);

  if (isLoading) return <main className="p-6">Carregando...</main>;
  if (error) return <main className="p-6 text-red-600">Erro: {String((error as any).message || error)}</main>;

  return (
    <main className="p-6">
      <h1 className="text-xl font-semibold mb-4">Selecione a empresa</h1>
      <ul className="space-y-2">
        {(data ?? []).map(function (e) {
          return (
            <li key={e.id}>
              <button
                onClick={function () {
                  localStorage.setItem("empresa_id", e.id);
                  router.push("/dashboard");
                }}
                className="border rounded p-3 w-full text-left hover:bg-gray-50"
              >
                {e.nome || "Sem nome (" + e.id + ")"}
              </button>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
"@

# 2.11 hooks/useKpis.ts
Write-Text (Join-Path $root "src\hooks\useKpis.ts") @"
"use client";

import { useQuery } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabaseClient";

export function useKpis(empresaId: string | null) {
  const supabase = getSupabaseClient();
  return useQuery({
    queryKey: ["kpis", empresaId],
    enabled: !!empresaId,
    queryFn: async function () {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const dd = String(today.getDate()).padStart(2, "0");
      const inicio = yyyy + "-" + mm + "-" + dd + " 00:00:00";
      const fim = yyyy + "-" + mm + "-" + dd + " 23:59:59";

      const [c1, c2, c3] = await Promise.all([
        supabase.from("contatos").select("id", { head: true, count: "exact" }).eq("empresa_id", empresaId),
        supabase.from("atendimentos").select("id", { head: true, count: "exact" }).eq("empresa_id", empresaId),
        supabase.from("agenda").select("id", { head: true, count: "exact" })
          .eq("empresa_id", empresaId).gte("data", inicio).lte("data", fim)
      ]);

      return {
        total_contatos: c1.count || 0,
        total_atendimentos: c2.count || 0,
        agenda_hoje: c3.count || 0
      };
    }
  });
}
"@

# 2.12 hooks/useContatosPaginados.ts
Write-Text (Join-Path $root "src\hooks\useContatosPaginados.ts") @"
"use client";

import { useQuery } from "@tanstack/react-query";
import { getSupabaseClient } from "@/lib/supabaseClient";

export function useContatosPaginados(empresaId: string | null, page: number, pageSize: number, filtroNome: string) {
  const supabase = getSupabaseClient();
  return useQuery({
    queryKey: ["contatos", empresaId, page, pageSize, filtroNome],
    enabled: !!empresaId,
    queryFn: async function () {
      const offset = (page - 1) * pageSize;
      let q = supabase.from("contatos")
        .select("id,nome,telefone,email,criado_em", { count: "exact" })
        .eq("empresa_id", empresaId).order("criado_em", { ascending: false })
        .range(offset, offset + pageSize - 1);

      if (filtroNome -ne $null -and $filtroNome -ne "") { } # placeholder PowerShell; ignorado no TS gerado
      // TS: if (filtroNome && filtroNome.trim() !== "") { q = q.ilike("nome", "%" + filtroNome + "%"); }

      const { data, count, error } = await q;
      if (error) throw error;
      return { rows: data || [], total: count || 0 };
    }
  });
}
"@ -replace '# placeholder PowerShell; ignorado no TS gerado', '' `
   -replace 'if \(filtroNome -ne \$null -and \$filtroNome -ne ""\) { }', 'if (filtroNome && filtroNome.trim() !== "") { q = q.ilike("nome", "%" + filtroNome + "%"); }'

# 2.13 app/dashboard/page.tsx
Write-Text (Join-Path $root "src\app\dashboard\page.tsx") @"
"use client";

import { useEffect, useState } from "react";
import { useKpis } from "@/hooks/useKpis";
import { useContatosPaginados } from "@/hooks/useContatosPaginados";
import Guard from "@/components/auth/Guard";
import { usePerfil } from "@/hooks/usePerfil";

export default function DashboardPage() {
  const [empresaId, setEmpresaId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const [filtro, setFiltro] = useState("");

  useEffect(function () {
    const id = typeof window !== "undefined" ? localStorage.getItem("empresa_id") : null;
    setEmpresaId(id);
  }, []);

  const { data: kpis } = useKpis(empresaId);
  const { data: contatos } = useContatosPaginados(empresaId, page, pageSize, filtro);
  const { data: perfil } = usePerfil(empresaId);

  const total = contatos?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const allow = !!perfil; // ajuste: perfil?.isSuperAdmin || perfil?.perfilNome === 'admin'

  return (
    <Guard allow={allow} fallback={<div className="p-6 text-red-600">Sem permissão para ver o dashboard.</div>}>
      <main className="p-6 space-y-6">
        <h1 className="text-xl font-semibold">Dashboard {empresaId ? "(Empresa " + empresaId + ")" : ""}</h1>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="border rounded p-4"><div className="text-sm text-gray-500">Contatos</div><div className="text-2xl font-bold">{kpis?.total_contatos ?? 0}</div></div>
          <div className="border rounded p-4"><div className="text-sm text-gray-500">Atendimentos</div><div className="text-2xl font-bold">{kpis?.total_atendimentos ?? 0}</div></div>
          <div className="border rounded p-4"><div className="text-sm text-gray-500">Eventos hoje</div><div className="text-2xl font-bold">{kpis?.agenda_hoje ?? 0}</div></div>
        </section>

        <section className="border rounded">
          <div className="p-4 flex items-center gap-2">
            <input className="border rounded p-2" placeholder="Buscar contato"
                   value={filtro} onChange={function (e) { setFiltro(e.target.value); setPage(1); }} />
          </div>

          <table className="w-full">
            <thead className="bg-gray-50"><tr><th className="text-left p-3">Nome</th><th className="text-left p-3">Telefone</th><th className="text-left p-3">Email</th></tr></thead>
            <tbody>
              {(contatos?.rows || []).map(function (row) {
                return (<tr key={row.id} className="border-t"><td className="p-3">{row.nome}</td><td className="p-3">{row.telefone}</td><td className="p-3">{row.email}</td></tr>);
              })}
            </tbody>
          </table>

          <div className="p-4 flex items-center gap-2">
            <button className="border rounded px-3 py-1" onClick={function () { setPage(Math.max(1, page - 1)); }} disabled={page <= 1}>Anterior</button>
            <span>Página {page} de {totalPages}</span>
            <button className="border rounded px-3 py-1" onClick={function () { setPage(Math.min(totalPages, page + 1)); }} disabled={page >= totalPages}>Próxima</button>
          </div>
        </section>
      </main>
    </Guard>
  );
}
"@

# --- 3) Limpa cache opcional do Next (evita erros de rename no Windows)
$nextCache = Join-Path $root ".next"
if (Test-Path $nextCache) { Remove-Item $nextCache -Recurse -Force }

Write-Host "`nPatch aplicado. Agora rode: npm run dev" -ForegroundColor Green
