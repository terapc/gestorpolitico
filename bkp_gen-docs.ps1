#---BLOCO 2 INICIO---

# === Gera documentos do projeto (Blueprint + AI Prompt + README enxuto) ===
$APP = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not $APP) { $APP = (Get-Location).Path }
Set-Location $APP
[System.IO.Directory]::SetCurrentDirectory($APP)
$utf8 = New-Object System.Text.UTF8Encoding($false)

$docs = Join-Path $APP "docs"
if (-not (Test-Path $docs)) { New-Item -ItemType Directory -Force -Path $docs | Out-Null }

$ts = Get-Date -Format "yyyy-MM-dd HH:mm"

# ---------------- Blueprint ----------------
$blueprint = @'
# Gestor Político SaaS — Blueprint de Produto & Arquitetura
Versão: __TIMESTAMP__

## 0) Resumo executivo
O **Gestor Político SaaS** é uma plataforma multi-empresa para campanhas e relacionamentos políticos.
MVP entrega CRUD de **Contatos** e **Campanhas**, com segurança por tenant via **Supabase Row Level Security (RLS)**.
Front-end em **Next.js 13 (App Router)** usando **@supabase/supabase-js** e autenticação nativa.

### Objetivos
- **Multi-tenant real**: visibilidade por vínculo em `usuarios_empresas`.
- **Produtividade**: telas simples, feedback claro, erros amigáveis.
- **Escalabilidade**: arquitetura modular, RLS como base de autorização.
- **Operação prática**: scripts para dev/limpeza e reset de senha (service role local).

### Fora do MVP
- Analytics avançados, mobile nativo, RBAC sofisticado além de perfis/permissões base.

---

## 1) Módulos (alto nível) e relações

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


Entidades principais (resumo)

empresas: tenant raiz.

usuarios: geridos pelo auth do Supabase.

usuarios_empresas (usuario_id, empresa_id): vínculo que controla RLS.

contatos (empresa_id, nome, …).

campanhas (empresa_id, titulo, descricao, …).

perfis_acesso / permissoes_perfil: base para RBAC simples (futuro).

Auxiliares: enderecos, contatos_profissionais, contatos_relacionamentos, anexos.

2) Multi-Tenant & Segurança (RLS)

Princípio: toda policy confere se auth.uid() tem vínculo em usuarios_empresas para o empresa_id do registro.

Exemplo SELECT em contatos:

create policy sel_contatos
on public.contatos for select
using (
  exists (
    select 1 from public.usuarios_empresas ue
    where ue.usuario_id = auth.uid()
      and ue.empresa_id = contatos.empresa_id
  )
);


Exemplo INSERT em campanhas:

create policy ins_campanhas
on public.campanhas for insert
with check (
  exists (
    select 1 from public.usuarios_empresas ue
    where ue.usuario_id = auth.uid()
      and ue.empresa_id = campanhas.empresa_id
  )
);


UPDATE/DELETE seguem o mesmo padrão.
Nunca usar current_setting('app.empresa_id') (evita acoplamento invisível).

3) Front-end (Next 13)

Páginas MVP:

/dashboard: contagens (contatos/campanhas) via select("id",{count:"exact"}).range(0,0).

/contatos: CRUD (nome).

/campanhas: CRUD (título/descrição).

Peças-chave:

src/lib/supabaseClient.ts: singleton usando NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY.

src/hooks/useEmpresa.tsx: gerencia empresa ativa (localStorage empresa_id), busca empresas por usuarios_empresas, sincroniza com auth.

src/app/providers.tsx: AuthProvider + EmpresaProvider + QueryClientProvider.

src/components/Topbar.tsx: troca de empresa + logout.

Convenções

Sempre filtrar por empresa_id no client (defesa em profundidade + RLS).

Mensagens de erro com “Tentar novamente”.

Código simples, desacoplado em poucos componentes reutilizáveis.

4) Back-end (Supabase)

.env.local (não comitar):

NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...


Tabelas mínimas (resumo)

empresas, usuarios, usuarios_empresas.

contatos, campanhas (+ índices por empresa_id).

Policies RLS: conforme exemplos do item 2 para SELECT/INSERT/UPDATE/DELETE.

Seeds exemplo (idempotentes)

with cfg as (select '<EMPRESA_UUID>'::uuid as empresa_id)
insert into public.contatos (empresa_id,nome)
select empresa_id, v.nome
from cfg cross join (values ('Contato A'),('Contato B')) v(nome)
on conflict do nothing;

insert into public.campanhas (empresa_id,titulo,descricao)
select empresa_id, 'Campanha 1','Exemplo' from cfg
on conflict do nothing;

5) Scripts (pasta scripts/)

dev.ps1: npm run dev.

clean.ps1: remove .next, cache next-swc, node_modules, package-lock.json e reinstala.

admin-set-password.mjs: redefine senha via Service Role (uso local, nunca em CI/CD).

6) Roadmap

Agora (MVP+)

CRUD Contatos/Campanhas estável, troca de empresa, logout.

Policies SELECT/INSERT/UPDATE/DELETE consolidadas.

Próximo

RBAC simples por perfil/permissões.

Tabela de atividades (log leve).

Depois

KPIs/relatórios, integrações, mobile.

7) Como rodar local

Set-ExecutionPolicy -Scope CurrentUser RemoteSigned -Force

Node 20.x (nvm-windows recomendado).

Criar .env.local com URL e ANON KEY.

npm install

npm run dev (ou npm run ps:dev se estiver com script).

FIM
'@

--------------- AI Prompt ----------------

$prompt = @'

AI PROMPT — Gestor Político SaaS

Você é assistente técnico deste projeto. Regras:

Manter arquitetura multi-tenant (RLS por usuarios_empresas + auth.uid()).

Em telas, sempre filtrar por empresa_id do useEmpresa() no client.

Evitar current_setting('app.empresa_id').

Padrões: Next 13 (App Router), TS, Tailwind. Supabase JS em singleton.

Quando gerar código:

Preferir funções puras e componentes simples.

Erros com mensagem + ação “Tentar novamente”.

Nos CRUDs, otimizar UX (loading, disabled, confirmação em delete).

Backlog sugerido:

Refatorar componentes compartilháveis (tabela, dialog, inputs).

Centralizar toasts.

Instrumentar contagens e latência leves (console por enquanto).

Check de qualidade:

Tipos TS ok, sem any silencioso.

Sem chaves de serviço na app (apenas local via scripts).

Comentários curtos quando houver “workarounds”.

FIM
'@

--------------- README curto ---------------

$readme = @'

Gestor Político SaaS

MVP multi-tenant (Next.js + Supabase) com CRUD de Contatos e Campanhas.

Docs: veja docs/GestorPoliticoSaaS_Blueprint.md

AI Prompt: veja docs/AI_PROMPT_GestorPolitico.md

Rodando
npm install
npm run dev


'@

--------------- Escrita dos arquivos ---------------

[IO.File]::WriteAllText((Join-Path $docs "GestorPoliticoSaaS_Blueprint.md"), ($blueprint -replace "TIMESTAMP", $ts), $utf8)
[IO.File]::WriteAllText((Join-Path $docs "AI_PROMPT_GestorPolitico.md"), $prompt, $utf8)

$readmePath = Join-Path $APP "README.md"
if (Test-Path $readmePath) {
Copy-Item $readmePath "$readmePath.bak.$(Get-Date -Format yyyyMMdd_HHmmss)" -Force
}
[IO.File]::WriteAllText($readmePath, $readme, $utf8)

Write-Host "n✅ Documentos gerados em:" -ForegroundColor Green Get-ChildItem $docs | Select-Object Name,Length,LastWriteTime | Format-Table Write-Host "nREADME.md atualizado." -ForegroundColor Green

#---BLOCO 2 FIM---