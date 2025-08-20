# Gestor PolÃ­tico SaaS

**Next.js 13 + Supabase**. Multi-empresa com RLS via `usuarios_empresas`.

## Rodar local
```powershell
npm install
npm run dev
```
Backend: configure `.env.local` com `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## Scripts Ãºteis
- `npm run ps:clean` â€” limpa `.next`, cache `next-swc`, `node_modules` e reinstala.
- `node .\scripts\admin-set-password.mjs --email <mail> --password <nova>` â€” redefine senha (precisa Service Role no ambiente).

## DocumentaÃ§Ã£o
- `docs/GestorPoliticoSaaS_Blueprint.md`
- `docs/AI_PROMPT_GestorPolitico.md`