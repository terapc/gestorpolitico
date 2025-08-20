# gen-docs.ps1 — Gera README.md único, .gitattributes e ajusta .gitignore (sem BOM)
$APP = "C:\Projetos\gestor-saas\app"
Set-Location $APP
[System.IO.Directory]::SetCurrentDirectory($APP)
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

# README.md (um único markdown completo)
$readme = @'
# Gestor Político SaaS

Projeto **Next.js 13** + **Supabase** (multi-empresa) com CRUD de **Contatos** e **Campanhas**, RLS por vínculo em `usuarios_empresas`.

---

## 1) Pré-requisitos
- Node **20.15.1** (recomendado nvm-windows)
- PowerShell com execução liberada:
```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned -Force
