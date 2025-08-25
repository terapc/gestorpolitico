# ====================================================================
# backup_gestor_saas.ps1
# Backup unificado do BANCO (Supabase via Session Pooler) e da PASTA do projeto.
# Padrões (casa):
#   - BK_DIR:  C:\Projetos\gestor-saas\bkp
#   - APP_DIR: C:\Projetos\gestor-saas\app
#   - PGBIN:   C:\Program Files\PostgreSQL\17\bin
# Requer: backup.secrets.ps1 no mesmo diretório definindo PGHOST/PGPORT/PGUSER/PGPASSWORD/PGDATABASE
# ====================================================================

param(
  [switch] $DbOnly,
  [switch] $AppOnly,
  [int]    $RetentionDays = 14,
  [switch] $VerboseLogs
)

$ErrorActionPreference = "Stop"

# ---------------------- Config ----------------------
$Global:BK_DIR  = "C:\Projetos\gestor-saas\bkp"
$Global:APP_DIR = "C:\Projetos\gestor-saas\app"
$Global:PGBIN   = "C:\Program Files\PostgreSQL\17\bin"
$Global:SECRETS_FILE = Join-Path $PSScriptRoot "backup.secrets.ps1"

# ---------------------- Utils ----------------------
function Ensure-Paths {
  foreach($p in @($Global:BK_DIR, $Global:APP_DIR, $Global:PGBIN)){
    if(-not (Test-Path $p)){ throw "Caminho não encontrado: $p" }
  }
  if(-not (Test-Path $Global:SECRETS_FILE)){
    Write-Warning "Arquivo de segredos ausente: $($Global:SECRETS_FILE). Crie a partir de backup.secrets.sample.ps1"
    throw "Parando por segurança (sem credenciais)."
  }
}

function Load-Secrets {
  . $Global:SECRETS_FILE

  $required = @("PGHOST","PGPORT","PGUSER","PGPASSWORD","PGDATABASE")
  foreach($k in $required){
    $item = Get-Item -Path ("Env:" + $k) -ErrorAction SilentlyContinue
    $val  = if ($item) { $item.Value } else { $null }
    if([string]::IsNullOrWhiteSpace($val)){
      throw "Variável de ambiente '$k' não definida/vazia em $($Global:SECRETS_FILE)."
    }
    Set-Item -Path ("Env:" + $k) -Value $val | Out-Null
  }
}

function New-Timestamp { return (Get-Date).ToString("yyyyMMdd_HHmmss") }

function Write-Log([string]$msg){
  if($VerboseLogs){ Write-Host ("[{0}] {1}" -f (Get-Date).ToString("HH:mm:ss"), $msg) }
  else { Write-Host $msg }
}

function Rotate-Backups {
  param([int]$Days = 14)
  $limit = (Get-Date).AddDays(-$Days)
  Get-ChildItem -Path $Global:BK_DIR -File -Include *.zip,*.dump,*.sql | Where-Object {
    $_.LastWriteTime -lt $limit
  } | ForEach-Object {
    Write-Log "Excluindo antigo: $($_.FullName)"
    Remove-Item $_.FullName -Force -ErrorAction SilentlyContinue
  }
}

# ---------------------- DB Backup ----------------------
function Backup-Database {
  Load-Secrets
  $ts = New-Timestamp

  $dumpFile   = Join-Path $Global:BK_DIR ("backup_" + $env:PGDATABASE + "_" + $ts + ".dump")
  $schemaFile = Join-Path $Global:BK_DIR ("schema_" + $ts + ".sql")
  $dataFile   = Join-Path $Global:BK_DIR ("data_" + $ts + ".sql")

  Write-Log "Iniciando backup do BANCO: $($env:PGDATABASE) ($($env:PGHOST):$($env:PGPORT))"

  $pg_dump    = Join-Path $Global:PGBIN "pg_dump.exe"
  $pg_restore = Join-Path $Global:PGBIN "pg_restore.exe"
  if(-not (Test-Path $pg_dump)){ throw "pg_dump não encontrado: $pg_dump" }
  if(-not (Test-Path $pg_restore)){ throw "pg_restore não encontrado: $pg_restore" }

  # 1) Dump custom (esquema+dados)
  & $pg_dump -h $env:PGHOST -p $env:PGPORT -U $env:PGUSER -d $env:PGDATABASE `
    -F c --no-owner --no-privileges -f $dumpFile

  # 2) Somente schema (texto)
  & $pg_dump -h $env:PGHOST -p $env:PGPORT -U $env:PGUSER -d $env:PGDATABASE `
    -F p --no-owner --no-privileges --schema-only -f $schemaFile

  # 3) Somente dados (texto)
  & $pg_dump -h $env:PGHOST -p $env:PGPORT -U $env:PGUSER -d $env:PGDATABASE `
    -F p --no-owner --no-privileges --data-only -f $dataFile

  # 4) Validação rápida
  & $pg_restore -l $dumpFile | Select-Object -First 20 | Out-Host

  Write-Log " Backup do banco concluído:"
  Write-Log (" - Dump:   " + $dumpFile)
  Write-Log (" - Schema: " + $schemaFile)
  Write-Log (" - Data:   " + $dataFile)
}

# ---------------------- App Folder Backup ----------------------
function Backup-AppFolder {
  $ts = New-Timestamp
  $zipFile = Join-Path $Global:BK_DIR ("app_" + $ts + ".zip")

  Write-Log "Iniciando backup da PASTA do projeto: $($Global:APP_DIR)"

  $excludes = @("node_modules",".git",".next",".turbo","dist","build",".vercel",".cache")
  $tmpDir = Join-Path $env:TEMP ("gp_backup_" + $ts)
  New-Item -ItemType Directory -Path $tmpDir | Out-Null

  try {
    Get-ChildItem -Path $Global:APP_DIR -Recurse | ForEach-Object {
      $relative = $_.FullName.Substring($Global:APP_DIR.Length).TrimStart('\')
      if([string]::IsNullOrWhiteSpace($relative)){ return }
      $skip = $false
      foreach($ex in $excludes){
        if($relative -like ($ex + "\*") -or $relative -eq $ex){ $skip = $true; break }
      }
      if(-not $skip){
        $dest = Join-Path $tmpDir $relative
        if($_.PSIsContainer){
          New-Item -ItemType Directory -Force -Path $dest | Out-Null
        } else {
          New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
          Copy-Item $_.FullName -Destination $dest -Force
        }
      }
    }

    Compress-Archive -Path "$tmpDir\*" -DestinationPath $zipFile -Force
    Write-Log " Backup da pasta concluído: $zipFile"
  }
  finally {
    if(Test-Path $tmpDir){ Remove-Item $tmpDir -Recurse -Force -ErrorAction SilentlyContinue }
  }
}

# ---------------------- Main ----------------------
Ensure-Paths
New-Item -ItemType Directory -Force -Path $Global:BK_DIR | Out-Null

if(-not $DbOnly -and -not $AppOnly){
  Backup-Database
  Backup-AppFolder
} elseif($DbOnly){
  Backup-Database
} elseif($AppOnly){
  Backup-AppFolder
}

Rotate-Backups -Days $RetentionDays
Write-Log "Finalizado."

