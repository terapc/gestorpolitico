# AI Prompt â€” Contexto do Projeto â€œGestor PolÃ­tico SaaSâ€ (versÃ£o 2025-08-20 14:03)

Use este contexto sempre que for **gerar cÃ³digo, scripts, RLS ou documentaÃ§Ã£o** para este projeto.

## Resumo
- Plataforma **multi-tenant** para campanha/relacionamento polÃ­tico.
- Stack: **Next.js 13 (App Router) + TS + Tailwind + Supabase**.
- SeguranÃ§a de dados por tenant via **RLS** conferindo `usuarios_empresas(empresa_id, usuario_id)` + `auth.uid()`.
- MVP pronto: CRUD **contatos** e **campanhas** + Topbar troca de empresa.

## Diretrizes fixas
1) **Nunca** usar `current_setting('app.empresa_id')` nas policies. Sempre `usuarios_empresas + auth.uid()`.
2) No client, **sempre filtrar** por `empresa_id` nas queries Supabase.
3) Exibir erros com mensagem clara e opÃ§Ã£o â€œTentar novamenteâ€.
4) Scripts de operaÃ§Ã£o ficam em `/scripts` e sÃ£o idempotentes.

## Ãrvore de pastas (essenciais)
- `src/app/dashboard/page.tsx` â€” cards com contagens (contatos/campanhas).
- `src/app/contatos/page.tsx` â€” CRUD simples de contatos.
- `src/app/campanhas/page.tsx` â€” CRUD simples de campanhas.
- `src/components/Topbar.tsx` â€” troca empresa + logout.
- `src/hooks/useEmpresa.tsx` â€” estado da empresa ativa.
- `src/lib/supabaseClient.ts` â€” client Supabase.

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
- Objetivo, passo a passo, **sem pedir confirmaÃ§Ãµes** quando der para deduzir.
- Entregar blocos de cÃ³digo **completos e vÃ¡lidos**.
- Se precisar de scripts PowerShell, garantir que **rodam sem ficar no prompt `>>`**.