# ====================================================================
# backup.secrets.sample.ps1  (NÃO COMITAR)
# Copie para "backup.secrets.ps1" no MESMO diretório do backup_gestor_saas.ps1
# e preencha com SUA string de conexão do Session Pooler do Supabase.
# ====================================================================

# Exemplo (Session Pooler + SSL). NÃO use aspas em variáveis se não precisar.
# Ajuste os valores para SUA instância. Não exponha isso no Git público.

$env:PGHOST     = "aws-1-sa-east-1.pooler.supabase.com"   # host do session pooler
$env:PGPORT     = "5432"
$env:PGUSER     = "postgres.xxxxxxxx"                      # usuário composto do pooler
$env:PGPASSWORD = "SUA_SENHA_AQUI"
$env:PGDATABASE = "postgres"
