# restore_gestor_saas.ps1 (v3 - compat PowerShell 5.x)
param(
  [string] $From = "latest",   # "latest" ou caminho .dump
  [switch] $UseSqlFiles,       # usa schema_*.sql + data_*.sql
  [switch] $CreateDb,          # DROP/CREATE antes de restaurar
  [switch] $Verify,            # compara stats origem x destino
  [string] $TargetDb,          # override do TARGET_DB (ex.: restore_test_...)
  [switch] $DropAfter,         # apaga o banco ao final (quando usado com TargetDb)
  [switch] $NoConfirm          # suprime confirmações (use só em bancos temporários)
)

$ErrorActionPreference = "Stop"

$BK_DIR = "C:\Projetos\gestor-saas\bkp"
$PGBIN  = "C:\Program Files\PostgreSQL\17\bin"

$ScriptDir = if ($PSScriptRoot) { $PSScriptRoot } elseif ($MyInvocation.MyCommand.Path) { Split-Path -Parent $MyInvocation.MyCommand.Path } else { (Get-Location).Path }
$RestoreSecrets = Join-Path $ScriptDir "restore.secrets.ps1"
$BackupSecrets  = Join-Path $ScriptDir "backup.secrets.ps1"

function Read-BackupSecrets {
  if (-not (Test-Path $BackupSecrets)) { return $null }
  $txt = Get-Content $BackupSecrets -Raw
  return @{
    Host = ($txt | Select-String -Pattern '\$env:PGHOST\s*=\s*"(.*?)"' -AllMatches).Matches.Value | ForEach-Object { ($_ -replace '.*?"(.*?)".*','$1') } | Select-Object -First 1
    Port = ($txt | Select-String -Pattern '\$env:PGPORT\s*=\s*"(.*?)"' -AllMatches).Matches.Value | ForEach-Object { ($_ -replace '.*?"(.*?)".*','$1') } | Select-Object -First 1
    User = ($txt | Select-String -Pattern '\$env:PGUSER\s*=\s*"(.*?)"' -AllMatches).Matches.Value | ForEach-Object { ($_ -replace '.*?"(.*?)".*','$1') } | Select-Object -First 1
    Db   = ($txt | Select-String -Pattern '\$env:PGDATABASE\s*=\s*"(.*?)"' -AllMatches).Matches.Value | ForEach-Object { ($_ -replace '.*?"(.*?)".*','$1') } | Select-Object -First 1
  }
}

function Load-Secrets {
  if (-not (Test-Path $RestoreSecrets)) { throw "restore.secrets.ps1 ausente em $ScriptDir." }
  . $RestoreSecrets

  foreach($k in @("PGHOST","PGPORT","PGUSER","PGPASSWORD")){
    $v = (Get-Item -Path ("Env:" + $k) -ErrorAction SilentlyContinue).Value
    if([string]::IsNullOrWhiteSpace($v)){ throw "Variável '$k' ausente/vazia nas secrets de restore." }
  }

  if ($TargetDb) { $env:TARGET_DB = $TargetDb }
  if ([string]::IsNullOrWhiteSpace($env:TARGET_DB)){ throw "Defina TARGET_DB em restore.secrets.ps1 ou use -TargetDb." }
  if (-not $env:MAINTENANCE_DB) { $env:MAINTENANCE_DB = "postgres" }

  $script:src = Read-BackupSecrets
}

function Ensure-Tools {
  foreach ($t in @("pg_dump.exe","pg_restore.exe","psql.exe")) {
    $full = Join-Path $PGBIN $t
    if (-not (Test-Path $full)) { throw "Ferramenta não encontrada: $full" }
  }
}

function Confirm-Action([string]$msg, [string]$confirmText){
  if ($NoConfirm -or $env:TARGET_DB -like 'restore_test_*') { return }
  Write-Host $msg -ForegroundColor Yellow
  $in = Read-Host ("Para confirmar, digite exatamente: " + $confirmText)
  if ($in -ne $confirmText) { throw "Ação cancelada pelo usuário." }
}

function Drop-Db([string]$db){
  & (Join-Path $PGBIN "psql.exe") -h $env:PGHOST -p $env:PGPORT -U $env:PGUSER -d $env:MAINTENANCE_DB -c "DROP DATABASE IF EXISTS ""$db"" WITH (FORCE);"
}

function Create-Db([string]$db){
  & (Join-Path $PGBIN "psql.exe") -h $env:PGHOST -p $env:PGPORT -U $env:PGUSER -d $env:MAINTENANCE_DB -c "CREATE DATABASE ""$db"";"
}

function Latest($pattern){
  Get-ChildItem -Path $BK_DIR -Filter $pattern | Sort-Object LastWriteTime -Descending | Select-Object -First 1
}

function Safety-Guards {
  if ($env:TARGET_DB -in @("postgres","template0","template1")){
    throw "Banco alvo inválido: $($env:TARGET_DB). Escolha outro nome."
  }
  if ($script:src -and $script:src.Host -and $script:src.Db){
    if ($script:src.Host -eq $env:PGHOST -and $script:src.Db -eq $env:TARGET_DB){
      Confirm-Action "ALERTA MÁXIMO: Você está prestes a restaurar no MESMO host e banco usados no backup!" ("SIM, EU QUERO RESTAURAR EM " + $env:TARGET_DB)
    }
  }
}

function Verify-Stats {
  if (-not (Test-Path $BackupSecrets)) { Write-Host "Sem backup.secrets.ps1  pular verificação de origem."; return }
  . $BackupSecrets

  $qryTablesAll = "select count(*) from information_schema.tables where table_type='BASE TABLE' and table_schema not in ('pg_catalog','information_schema');"
  $qryTablesPub = "select count(*) from information_schema.tables where table_type='BASE TABLE' and table_schema='public';"
  $qryRowsEst   = @"
select coalesce(sum(reltuples),0)::bigint
from pg_class c
join pg_namespace n on n.oid=c.relnamespace
where relkind='r' and nspname not in ('pg_catalog','information_schema');
"@

  $psql = (Join-Path $PGBIN "psql.exe")

  Write-Host "Coletando estatísticas da ORIGEM (pooler)..." -ForegroundColor Cyan
  $srcAll = & $psql -t -A -h $env:PGHOST  -p $env:PGPORT  -U $env:PGUSER  -d $env:PGDATABASE  -c $qryTablesAll
  $srcPub = & $psql -t -A -h $env:PGHOST  -p $env:PGPORT  -U $env:PGUSER  -d $env:PGDATABASE  -c $qryTablesPub
  $srcEst = & $psql -t -A -h $env:PGHOST  -p $env:PGPORT  -U $env:PGUSER  -d $env:PGDATABASE  -c $qryRowsEst

  Write-Host "Coletando estatísticas do DESTINO (restore)..." -ForegroundColor Cyan
  $dstAll = & $psql -t -A -h $env:PGHOST  -p $env:PGPORT  -U $env:PGUSER  -d $env:TARGET_DB  -c $qryTablesAll
  $dstPub = & $psql -t -A -h $env:PGHOST  -p $env:PGPORT  -U $env:PGUSER  -d $env:TARGET_DB  -c $qryTablesPub
  $dstEst = & $psql -t -A -h $env:PGHOST  -p $env:PGPORT  -U $env:PGUSER  -d $env:TARGET_DB  -c $qryRowsEst

  Write-Host "== Verificação básica ==" -ForegroundColor Green
  "{0,-24} {1,12}  ->  {2,12}" -f "Tabelas (todas):", $srcAll.Trim(), $dstAll.Trim() | Write-Host
  "{0,-24} {1,12}  ->  {2,12}" -f "Tabelas (public):", $srcPub.Trim(), $dstPub.Trim() | Write-Host
  "{0,-24} {1,12}  ->  {2,12}" -f "Linhas estimadas:", $srcEst.Trim(), $dstEst.Trim() | Write-Host
  Write-Host "(Obs.: 'linhas estimadas' usa reltuples; é aproximação.)"
}

# ================= Main =================
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
Load-Secrets
Ensure-Tools
Safety-Guards

if ($CreateDb) {
  Confirm-Action ("ATENÇÃO: Isso vai APAGAR (DROP) e CRIAR o banco de destino '" + $env:TARGET_DB + "'.") $env:TARGET_DB
  Drop-Db $env:TARGET_DB
  Create-Db $env:TARGET_DB
}

if ($UseSqlFiles) {
  $schema = Latest "schema_*.sql"
  $data   = Latest "data_*.sql"
  if (-not $schema -or -not $data) { throw "schema_*.sql e/ou data_*.sql não encontrados em $BK_DIR." }

  Write-Host "Aplicando schema: $($schema.FullName)" -ForegroundColor Cyan
  & (Join-Path $PGBIN "psql.exe") -h $env:PGHOST -p $env:PGPORT -U $env:PGUSER -d $env:TARGET_DB -f $schema.FullName

  Write-Host "Aplicando data: $($data.FullName)" -ForegroundColor Cyan
  & (Join-Path $PGBIN "psql.exe") -h $env:PGHOST -p $env:PGPORT -U $env:PGUSER -d $env:TARGET_DB -f $data.FullName

  Write-Host " Restore via schema+data concluído." -ForegroundColor Green
} else {
  $dumpPath = if ($From -eq "latest") {
    $dump = Latest "backup_*.dump"
    if (-not $dump) { throw "Nenhum arquivo backup_*.dump encontrado em $BK_DIR." }
    $dump.FullName
  } else {
    (Resolve-Path $From).Path
  }

  Write-Host "Restaurando do dump: $dumpPath" -ForegroundColor Cyan
  & (Join-Path $PGBIN "pg_restore.exe") -h $env:PGHOST -p $env:PGPORT -U $env:PGUSER -d $env:TARGET_DB -c --if-exists --no-owner --no-privileges -v $dumpPath
  Write-Host " Restore a partir do dump concluído." -ForegroundColor Green
}

if ($Verify) { Verify-Stats }

if ($DropAfter -and ($env:TARGET_DB -like 'restore_test_*')) {
  if (-not $NoConfirm) { Confirm-Action ("Apagar banco temporário '" + $env:TARGET_DB + "'?") $env:TARGET_DB }
  Drop-Db $env:TARGET_DB
  Write-Host " Banco temporário removido."
}
