# Gestor PolÃ­tico SaaS â€” Blueprint de Produto & Arquitetura
VersÃ£o: 2025-08-20 14:03

## 0) Resumo executivo
O **Gestor PolÃ­tico SaaS** Ã© uma plataforma multi-empresa para campanhas e relacionamentos polÃ­ticos.
Entrega cadastros de **contatos**, **campanhas**, **perfis de acesso** e **gestÃ£o de permissÃµes**, com seguranÃ§a de dados por tenant usando **Supabase Row Level Security (RLS)**.
O front-end Ã© **Next.js 13 (App Router)** consumindo **Supabase JS** com autenticaÃ§Ã£o nativa.

### Objetivos
- **Multi-tenant**: cada usuÃ¡rio enxerga apenas os dados das empresas Ã s quais possui vÃ­nculo.
- **Produtividade**: CRUD simples e claro de Contatos e Campanhas (MVP).
- **Escalabilidade**: arquitetura modular; autorizaÃ§Ã£o consistente no banco (RLS).
- **OperaÃ§Ã£o prÃ¡tica**: scripts para dev/limpeza e reset de senha com Service Role (local).

### Fora do escopo (MVP)
- Analytics avanÃ§ados (por ora, contagens simples no Dashboard).
- RBAC complexo (existe base por perfis/permissÃµes; MVP simples).
- Offline-first/mobile nativo.

---

## 1) MÃ³dulos & Relacionamentos (alto nÃ­vel)
```mermaid
graph TD
  A[AutenticaÃ§Ã£o Supabase] --> U[UsuÃ¡rios]
  U --> UE[UsuÃ¡rios_Empresas]
  UE --> E[Empresas]
  E --> C[Contatos]
  E --> CA[Campanhas]
  U --> P[Perfis de Acesso]
  P --> PP[PermissÃµes por Perfil]
  C --> CP[Contatos Profissionais]
  C --> R[Relacionamentos de Contatos]
  C --> EN[EndereÃ§os]
  C --> AN[Anexos]
```
**Entidades principais:**
- **empresas**: tenant raiz.
- **usuarios**: gerenciados pelo auth do Supabase.
- **usuarios_empresas (usuario_id, empresa_id)**: vÃ­nculo que determina visibilidade por RLS.
- **contatos (empresa_id, nome, â€¦)**: cadastro de pessoas.
- **campanhas (empresa_id, titulo, descricao, â€¦)**: iniciativas ligadas Ã  empresa.
- **perfis_acesso (empresa_id, â€¦) + permissoes_perfil (perfil_id, â€¦)**: base para RBAC simples.
- Auxiliares: **enderecos**, **contatos_profissionais**, **contatos_relacionamentos**, **anexos**.

---

## 2) Multi-tenant & SeguranÃ§a (RLS)
**PrincÃ­pio:** toda policy confere se `auth.uid()` tem vÃ­nculo em `usuarios_empresas` para o `empresa_id` do registro.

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

**UPDATE/DELETE:** mesmo padrÃ£o e o cliente sempre filtra por `empresa_id` (defesa em profundidade).  
**Diretriz:** nÃ£o usar `current_setting('app.empresa_id')`.

---

## 3) Frontâ€‘end (Next.js 13)
**Stack:** Next 13.5, TS, Tailwind, `@supabase/supabase-js`, React Query (QueryClientProvider).

**PÃ¡ginas MVP:**
- `src/app/dashboard/page.tsx`: contagens (contatos/campanhas) via `select(..., { count: "exact" }).range(0,0)`.
- `src/app/contatos/page.tsx`: CRUD simples (nome).
- `src/app/campanhas/page.tsx`: CRUD simples (tÃ­tulo/descriÃ§Ã£o).
- `src/components/Topbar.tsx`: troca de empresa + logout.
- `src/hooks/useEmpresa.tsx`: gerencia empresa ativa (localStorage) e carrega empresas do usuÃ¡rio.

**ConvenÃ§Ãµes:**
- Sempre filtrar por `empresa_id` no client.
- Exibir erros Supabase com mensagem + â€œTentar novamenteâ€.
- Componentizar aos poucos (botÃµes, tabelas, diÃ¡logos).

---

## 4) Backâ€‘end (Supabase)
`.env.local` (nÃ£o comitar):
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
1. CRUDs estÃ¡veis (contatos/campanhas) âœ…
2. PermissÃµes por perfil (RBAC simples) â†’ travar botÃµes/rotas por perfil.
3. ImportaÃ§Ã£o CSV de contatos com validaÃ§Ã£o e prÃ©-visualizaÃ§Ã£o.
4. KPIs bÃ¡sicos (cards no dashboard) + filtros por data/empresa.
5. Auditoria (tabela `eventos_auditoria` + hooks no app).
6. Deploy (Vercel) + Supabase (prod) + variÃ¡veis seguras.

---

## 6) OperaÃ§Ã£o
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