# === Gera documentos do projeto (Blueprint + AI Prompt) ===
# Uso:
#   1) Coloque este arquivo (gen-docs.ps1) na raiz do projeto.
#   2) No PowerShell:  powershell -ExecutionPolicy Bypass -File .\gen-docs.ps1

param(
  [string]$AppPath = (Get-Location).Path
)

# ---------- Setup ----------
Set-Location $AppPath
[System.IO.Directory]::SetCurrentDirectory($AppPath)
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

$docsDir = Join-Path $AppPath "docs"
if (-not (Test-Path $docsDir)) { New-Item -ItemType Directory -Force -Path $docsDir | Out-Null }

$tsIso   = Get-Date -Format "yyyy-MM-dd HH:mm"
$tsShort = Get-Date -Format "yyyyMMdd_HHmm"

# ---------- Blueprint (docs/GestorPoliticoSaaS_Blueprint.md) ----------
$blueprint = @'
# Gestor Político SaaS — Blueprint de Produto & Arquitetura
Versão: __TIMESTAMP__

## 0) Resumo executivo
O **Gestor Político SaaS** é uma plataforma multi-empresa para campanhas e relacionamentos políticos.
Entrega cadastros de **contatos**, **campanhas**, **perfis de acesso** e **gestão de permissões**, com segurança de dados por tenant usando **Supabase Row Level Security (RLS)**.
O front-end é **Next.js 13 (App Router)** consumindo **Supabase JS** com autenticação nativa.

### Objetivos
- **Multi-tenant**: cada usuário enxerga apenas os dados das empresas às quais possui vínculo.
- **Produtividade**: CRUD simples e claro de Contatos e Campanhas (MVP).
- **Escalabilidade**: arquitetura modular; autorização consistente no banco (RLS).
- **Operação prática**: scripts para dev/limpeza e reset de senha com Service Role (local).

### Fora do escopo (MVP)
- Analytics avançados (por ora, contagens simples no Dashboard).
- RBAC complexo (existe base por perfis/permissões; MVP simples).
- Offline-first/mobile nativo.

---

## 1) Módulos & Relacionamentos (alto nível)
```mermaid
graph TD
  A[Autenticação Supabase] --> U[Usuários]
  U --> UE[Usuários_Empresas]
  UE --> E[Empresas]
  E --> C[Contatos]
  E --> CA[Campanhas]
  U --> P[Perfis de Acesso]
  P --> PP[Permissões por Perfil]
  C --> CP[Contatos Profissionais]
  C --> R[Relacionamentos de Contatos]
  C --> EN[Endereços]
  C --> AN[Anexos]
```
**Entidades principais:**
- **empresas**: tenant raiz.
- **usuarios**: gerenciados pelo auth do Supabase.
- **usuarios_empresas (usuario_id, empresa_id)**: vínculo que determina visibilidade por RLS.
- **contatos (empresa_id, nome, …)**: cadastro de pessoas.
- **campanhas (empresa_id, titulo, descricao, …)**: iniciativas ligadas à empresa.
- **perfis_acesso (empresa_id, …) + permissoes_perfil (perfil_id, …)**: base para RBAC simples.
- Auxiliares: **enderecos**, **contatos_profissionais**, **contatos_relacionamentos**, **anexos**.

---

## 2) Multi-tenant & Segurança (RLS)
**Princípio:** toda policy confere se `auth.uid()` tem vínculo em `usuarios_empresas` para o `empresa_id` do registro.

**Ex.: SELECT em `contatos`:**
```sql
create policy sel_contatos
on public.contatos for select
using (
  exists (
    select 1 from public.usuarios_empresas ue
    where ue.usuario_id = auth.uid()
      and ue.empresa_id = contatos.empresa_id
  )
);
```

**Ex.: INSERT em `campanhas`:**
```sql
create policy ins_campanhas
on public.campanhas for insert
with check (
  exists (
    select 1 from public.usuarios_empresas ue
    where ue.usuario_id = auth.uid()
      and ue.empresa_id = campanhas.empresa_id
  )
);
```

**UPDATE/DELETE:** mesmo padrão e o cliente sempre filtra por `empresa_id` (defesa em profundidade).  
**Diretriz:** não usar `current_setting('app.empresa_id')`.

---

## 3) Front‑end (Next.js 13)
**Stack:** Next 13.5, TS, Tailwind, `@supabase/supabase-js`, React Query (QueryClientProvider).

**Páginas MVP:**
- `src/app/dashboard/page.tsx`: contagens (contatos/campanhas) via `select(..., { count: "exact" }).range(0,0)`.
- `src/app/contatos/page.tsx`: CRUD simples (nome).
- `src/app/campanhas/page.tsx`: CRUD simples (título/descrição).
- `src/components/Topbar.tsx`: troca de empresa + logout.
- `src/hooks/useEmpresa.tsx`: gerencia empresa ativa (localStorage) e carrega empresas do usuário.

**Convenções:**
- Sempre filtrar por `empresa_id` no client.
- Exibir erros Supabase com mensagem + “Tentar novamente”.
- Componentizar aos poucos (botões, tabelas, diálogos).

---

## 4) Back‑end (Supabase)
`.env.local` (não comitar):
```ini
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
# uso local excepcional (nunca no front):
# SUPABASE_SERVICE_ROLE_KEY=...
```

**Scripts (`/scripts`):**
- `dev.ps1`: sobe `npm run dev`.
- `clean.ps1`: remove `.next`, cache `next-swc`, `node_modules`, `package-lock.json` e reinstala.
- `admin-set-password.mjs`: redefinir senha com Service Role (uso local).

---

## 5) Roadmap (resumo)
1. CRUDs estáveis (contatos/campanhas) ✅
2. Permissões por perfil (RBAC simples) → travar botões/rotas por perfil.
3. Importação CSV de contatos com validação e pré-visualização.
4. KPIs básicos (cards no dashboard) + filtros por data/empresa.
5. Auditoria (tabela `eventos_auditoria` + hooks no app).
6. Deploy (Vercel) + Supabase (prod) + variáveis seguras.

---

## 6) Operação
**Trocar senha (local):**
```powershell
$env:SUPABASE_URL="https://SEU-PROJ.supabase.co"
$env:SUPABASE_SERVICE_ROLE_KEY="SEU_SERVICE_ROLE"
node .\scripts\admin-set-password.mjs --email "user@dominio.com" --password "NovaSenha123"
```

**Limpar caches:**
```powershell
npm run ps:clean
```

**Rodar dev:**
```powershell
npm run dev
```
'@

$blueprint = $blueprint -replace '__TIMESTAMP__', $tsIso
$blueprintPath = Join-Path $docsDir "GestorPoliticoSaaS_Blueprint.md"
[System.IO.File]::WriteAllText($blueprintPath, $blueprint, $utf8NoBom)

# ---------- AI Prompt (docs/AI_PROMPT_GestorPolitico.md) ----------
$prompt = @'
# AI Prompt — Contexto do Projeto “Gestor Político SaaS” (versão __TIMESTAMP__)

Use este contexto sempre que for **gerar código, scripts, RLS ou documentação** para este projeto.

## Resumo
- Plataforma **multi-tenant** para campanha/relacionamento político.
- Stack: **Next.js 13 (App Router) + TS + Tailwind + Supabase**.
- Segurança de dados por tenant via **RLS** conferindo `usuarios_empresas(empresa_id, usuario_id)` + `auth.uid()`.
- MVP pronto: CRUD **contatos** e **campanhas** + Topbar troca de empresa.

## Diretrizes fixas
1) **Nunca** usar `current_setting('app.empresa_id')` nas policies. Sempre `usuarios_empresas + auth.uid()`.
2) No client, **sempre filtrar** por `empresa_id` nas queries Supabase.
3) Exibir erros com mensagem clara e opção “Tentar novamente”.
4) Scripts de operação ficam em `/scripts` e são idempotentes.

## Árvore de pastas (essenciais)
- `src/app/dashboard/page.tsx` — cards com contagens (contatos/campanhas).
- `src/app/contatos/page.tsx` — CRUD simples de contatos.
- `src/app/campanhas/page.tsx` — CRUD simples de campanhas.
- `src/components/Topbar.tsx` — troca empresa + logout.
- `src/hooks/useEmpresa.tsx` — estado da empresa ativa.
- `src/lib/supabaseClient.ts` — client Supabase.

## Exemplo de policy
```sql
create policy sel_contatos
on public.contatos for select
using (
  exists (
    select 1 from public.usuarios_empresas ue
    where ue.usuario_id = auth.uid()
      and ue.empresa_id = contatos.empresa_id
  )
);
```

## Tom de respostas esperado da IA
- Objetivo, passo a passo, **sem pedir confirmações** quando der para deduzir.
- Entregar blocos de código **completos e válidos**.
- Se precisar de scripts PowerShell, garantir que **rodam sem ficar no prompt `>>`**.
'@

$prompt = $prompt -replace '__TIMESTAMP__', $tsIso
$promptPath = Join-Path $docsDir "AI_PROMPT_GestorPolitico.md"
[System.IO.File]::WriteAllText($promptPath, $prompt, $utf8NoBom)

# ---------- README.md (curto) ----------
$readme = @'
# Gestor Político SaaS

**Next.js 13 + Supabase**. Multi-empresa com RLS via `usuarios_empresas`.

## Rodar local
```powershell
npm install
npm run dev
```
Backend: configure `.env.local` com `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## Scripts úteis
- `npm run ps:clean` — limpa `.next`, cache `next-swc`, `node_modules` e reinstala.
- `node .\scripts\admin-set-password.mjs --email <mail> --password <nova>` — redefine senha (precisa Service Role no ambiente).

## Documentação
- `docs/GestorPoliticoSaaS_Blueprint.md`
- `docs/AI_PROMPT_GestorPolitico.md`
'@

$readmePath = Join-Path $AppPath "README.md"
if (Test-Path $readmePath) {
  Copy-Item $readmePath "$readmePath.bak.$tsShort"
}
[System.IO.File]::WriteAllText($readmePath, $readme, $utf8NoBom)

Write-Host "OK! Gerado:" -ForegroundColor Green
Write-Host " - $blueprintPath"
Write-Host " - $promptPath"
Write-Host " - $readmePath (backup criado se já existia)"
