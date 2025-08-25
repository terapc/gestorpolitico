# gp_backup_menu.ps1 (v3.1 - PS 5.x)
param([int]$RetentionDays = 14)

$ErrorActionPreference = "Stop"

$BK_DIR  = "C:\Projetos\gestor-saas\bkp"
$APP_DIR = "C:\Projetos\gestor-saas\app"
$PGBIN   = "C:\Program Files\PostgreSQL\17\bin"

$BACKUP_SCRIPT  = Join-Path $BK_DIR "backup_gestor_saas.ps1"
$RESTORE_SCRIPT = Join-Path $BK_DIR "restore_gestor_saas.ps1"
$SECRETS_FILE   = Join-Path $BK_DIR "backup.secrets.ps1"

# ==== Git (repo do app) ====
$APP_REPO = "C:\Projetos\gestor-saas\app"
$OPS_DIR  = Join-Path $APP_REPO "ops\backup"

# ---- logging de sessão
$LOG_DIR = Join-Path $BK_DIR "logs"
New-Item -ItemType Directory -Force -Path $LOG_DIR | Out-Null
$ts = (Get-Date).ToString("yyyyMMdd_HHmmss")
$LOG_PATH = Join-Path $LOG_DIR ("menu_" + $ts + ".log")
try { Start-Transcript -Path $LOG_PATH -Append | Out-Null } catch {}

function Wait-Enter { Read-Host "Pressione ENTER para continuar..." | Out-Null }

function BytesToHuman([long]$b){
  if($b -ge 1TB){ '{0:N2} TB' -f ($b/1TB) }
  elseif($b -ge 1GB){ '{0:N2} GB' -f ($b/1GB) }
  elseif($b -ge 1MB){ '{0:N2} MB' -f ($b/1MB) }
  else { '{0:N0} B' -f $b }
}
function Disk-FreeInfo {
  $drive = (Get-Item $BK_DIR).PSDrive
  $free  = $drive.Free
  $used  = $drive.Used
  $total = $free + $used
  Write-Host ("Unidade: {0}  Livre: {1}  Total: {2}" -f $drive.Name, (BytesToHuman $free), (BytesToHuman $total))
}
function Rotate-Backups-Now([int]$Days){
  $limit = (Get-Date).AddDays(-$Days)
  Get-ChildItem -Path $BK_DIR -File -Include *.zip,*.dump,*.sql | Where-Object {
    $_.LastWriteTime -lt $limit
  } | ForEach-Object {
    Write-Host "Excluindo antigo: $($_.FullName)"
    Remove-Item $_.FullName -Force -ErrorAction SilentlyContinue
  }
  Write-Host "Rotação concluída."
}
function List-Backups {
  $files = Get-ChildItem $BK_DIR -File -Include backup_*.dump, schema_*.sql, data_*.sql, app_*.zip |
    Sort-Object LastWriteTime -Descending | Select-Object -First 15
  if(-not $files){ Write-Host "Nenhum arquivo de backup encontrado."; return }
  $files | Select-Object LastWriteTime, Name, @{n='Tamanho';e={BytesToHuman $_.Length}} | Format-Table -AutoSize
}
function Open-Backups { Start-Process explorer.exe $BK_DIR }

function PreFlight {
  Write-Host "== Pré-checagem do ambiente ==" -ForegroundColor Cyan
  if (-not (Test-Path $BK_DIR)) { New-Item -ItemType Directory -Path $BK_DIR | Out-Null }
  if (-not (Test-Path $APP_DIR)) { throw "Pasta do projeto não encontrada: $APP_DIR" }
  if (-not (Test-Path $PGBIN))   { throw "Pasta do PostgreSQL BIN não encontrada: $PGBIN" }
  if (-not (Test-Path $SECRETS_FILE)) { throw "Arquivo de segredos ausente: $SECRETS_FILE" }

  Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
  Unblock-File $SECRETS_FILE
  . $SECRETS_FILE

  & (Join-Path $PGBIN "pg_dump.exe") --version | Out-Host
  & (Join-Path $PGBIN "psql.exe") --version | Out-Host

  Test-NetConnection $env:PGHOST -Port ([int]$env:PGPORT) | Out-Host
  & (Join-Path $PGBIN "psql.exe") -h $env:PGHOST -p $env:PGPORT -U $env:PGUSER -d $env:PGDATABASE -c "select current_user, current_database(), now();" | Out-Host
  Disk-FreeInfo
  Write-Host "OK!" -ForegroundColor Green
}

function Do-BackupDb   { PreFlight;  & $BACKUP_SCRIPT -DbOnly  -VerboseLogs -RetentionDays $RetentionDays }
function Do-BackupApp  { if (-not (Test-Path $BK_DIR)) { New-Item -ItemType Directory -Path $BK_DIR | Out-Null }; if (-not (Test-Path $APP_DIR)) { throw "Pasta do projeto não encontrada: $APP_DIR" }; & $BACKUP_SCRIPT -AppOnly -VerboseLogs -RetentionDays $RetentionDays }
function Do-BackupFull { PreFlight;  & $BACKUP_SCRIPT -VerboseLogs -RetentionDays $RetentionDays }

function DryRun-Restore {
  $dump = Get-ChildItem -Path $BK_DIR -Filter "backup_*.dump" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if(-not $dump){ Write-Host "Nenhum backup_*.dump encontrado."; return }
  Write-Host "Listando conteúdo do dump: $($dump.FullName)" -ForegroundColor Cyan
  & (Join-Path $PGBIN "pg_restore.exe") -l $dump.FullName | Select-Object -First 50 | Out-Host
}
function Do-Restore-Dump {
  if (-not (Test-Path $RESTORE_SCRIPT)) { throw "Script de restore ausente: $RESTORE_SCRIPT" }
  $create = $false
  $resp = Read-Host "Criar/zerar banco de destino antes da restauração? (S/N)"
  if ($resp -match '^[sS]') { $create = $true }
  & $RESTORE_SCRIPT -From "latest" -CreateDb:($create) -Verbose
}
function Do-Restore-Sql {
  if (-not (Test-Path $RESTORE_SCRIPT)) { throw "Script de restore ausente: $RESTORE_SCRIPT" }
  $create = $false
  $resp = Read-Host "Criar/zerar banco de destino antes de aplicar schema+data? (S/N)"
  if ($resp -match '^[sS]') { $create = $true }
  & $RESTORE_SCRIPT -UseSqlFiles -CreateDb:($create) -Verbose
}
function Do-Verify {
  if (-not (Test-Path $RESTORE_SCRIPT)) { throw "Script de restore ausente: $RESTORE_SCRIPT" }
  & $RESTORE_SCRIPT -From "latest" -Verify -Verbose
}
# --- Restore de TESTE (compat PS 5.x)
function Do-Restore-Test {
  if (-not (Test-Path $RESTORE_SCRIPT)) { throw "Script de restore ausente: $RESTORE_SCRIPT" }
  $restoreSecrets = Join-Path $BK_DIR "restore.secrets.ps1"
  if (-not (Test-Path $restoreSecrets)) { throw "Crie $restoreSecrets a partir do sample." }
  Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass -Force
  . $restoreSecrets

  $tmpDb = "restore_test_{0}" -f (Get-Date).ToString("yyyyMMdd_HHmmss")
  Write-Host "Banco temporário: $tmpDb" -ForegroundColor Cyan

  & $RESTORE_SCRIPT -From "latest" -TargetDb $tmpDb -CreateDb -Verify -NoConfirm -Verbose

  $del = Read-Host "Apagar o banco temporário agora? (S/N)"
  if ($del -match '^[sS]') {
    $maintDb = if ([string]::IsNullOrWhiteSpace($env:MAINTENANCE_DB)) { "postgres" } else { $env:MAINTENANCE_DB }
    & (Join-Path $PGBIN "psql.exe") -h $env:PGHOST -p $env:PGPORT -U $env:PGUSER -d $maintDb -c "DROP DATABASE IF EXISTS ""$tmpDb"" WITH (FORCE);"
    Write-Host "Banco temporário apagado."
  } else {
    Write-Host "Banco temporário $tmpDb mantido para inspeção." -ForegroundColor Yellow
  }
}
function Change-Retention {
  $new = Read-Host "Nova retenção em dias (atual $RetentionDays)"
  if([int]::TryParse($new, [ref]([int]$null))){
    $script:RetentionDays = [int]$new
    Write-Host "Retenção atualizada para $script:RetentionDays dias."
  } else { Write-Host "Valor inválido."; }
}
function Show-HelpQuick {
  Write-Host "Ajuda rápida:" -ForegroundColor Yellow
  Write-Host "0) Pré-cheque -> testa conexão/credenciais e espaço livre."
  Write-Host "1) Backup Banco -> gera .dump + schema.sql + data.sql."
  Write-Host "2) Backup App -> zip do projeto (sem node_modules/.git/etc.)."
  Write-Host "3) Completo -> 1 + 2."
  Write-Host "4) Restore do dump -> mais confiável. Pede confirmação (DROP/CREATE)."
  Write-Host "5) Restore via SQL -> menos robusto (FKs); use só se precisar."
  Write-Host "6) Verificar restore -> compara nº de tabelas e linhas estimadas."
  Write-Host "T) Restore de TESTE -> cria banco temp, verifica e pergunta se apaga."
  Write-Host "G) Git: publica scripts (ops/backup) no repo (sem dumps/segredos)."
}
function Show-HelpDetailed {
$txt = @"
MANUAL DETALHADO  Gestor SaaS Backup & Restore

Segurança:
- Segredos em backup.secrets.ps1 (pooler) e restore.secrets.ps1 (alvo). NÃO versionar.
- Restore tem confirmação e impede restaurar no mesmo host/DB do backup sem alerta forte.
- Use sempre banco de teste para validação (ex.: localhost:5432).

Fluxo recomendado:
0 Pré-cheque  1 Backup Banco (ou 3 Completo)  T Restore de TESTE  6 Verificação  L/O Auditoria

Padrões:
- BK_DIR:  $BK_DIR
- APP_DIR: $APP_DIR
- PGBIN:   $PGBIN

Git (opção G):
- Sobe SOMENTE scripts e runbooks para app\ops\backup\ (repo público).
- NUNCA inclui dumps/.sql/.zip/segredos.
"@
  Write-Host $txt
  if ((Read-Host "Salvar este manual em RUNBOOK_BACKUP_RESTORE.txt? (S/N)") -match '^[sS]') {
    $path = Join-Path $BK_DIR "RUNBOOK_BACKUP_RESTORE.txt"
    Set-Content -Path $path -Value $txt -Encoding UTF8
    Write-Host "Manual salvo em $path"
  }
}

# ==== Git helpers ====
function Git-PublishOps {
  if (-not (Test-Path (Join-Path $APP_REPO ".git"))) { throw "Repo Git não encontrado em $APP_REPO" }
  New-Item -ItemType Directory -Force -Path $OPS_DIR | Out-Null

  # .gitignore de reforço (defense-in-depth)
  $gi = @"
backup.secrets.ps1
*.dump
*.sql
*.zip
logs/
"@
  Set-Content -Path (Join-Path $OPS_DIR ".gitignore") -Value $gi -Encoding UTF8

  $whitelist = @(
    "backup_gestor_saas.ps1",
    "restore_gestor_saas.ps1",
    "gp_backup_menu.ps1",
    "backup.secrets.sample.ps1",
    "RUNBOOK*.txt",
    "RUNBOOK*.md"
  )
  foreach($pat in $whitelist){
    Get-ChildItem -Path $BK_DIR -Filter $pat -File -ErrorAction SilentlyContinue | ForEach-Object {
      Copy-Item $_.FullName -Destination (Join-Path $OPS_DIR $_.Name) -Force
    }
  }

  Push-Location $APP_REPO
  $branch = (& git rev-parse --abbrev-ref HEAD).Trim()
  $remote = (& git remote get-url origin).Trim()
  Write-Host "Repo: $APP_REPO" -ForegroundColor Cyan
  Write-Host "Branch: $branch  Remote: $remote" -ForegroundColor Cyan
  $ok = Read-Host "CONFIRMA publicar scripts (sem dumps/segredos) no repo PÚBLICO? Digite: SIM"
  if ($ok -ne "SIM") { Pop-Location; throw "Cancelado." }

  & git add -A "ops/backup"
  $staged = (& git diff --cached --name-only).Trim()
  if ([string]::IsNullOrWhiteSpace($staged)) {
    Write-Host "Nenhuma mudança para publicar." -ForegroundColor Yellow
    Pop-Location
    return
  }
  $msg = "chore(ops): update backup/restore scripts ($(Get-Date -Format 'yyyy-MM-dd HH:mm'))"
  & git commit -m $msg
  & git push
  Pop-Location
  Write-Host "Publicação concluída." -ForegroundColor Green
}

function Show-Menu {
  if (-not $env:GP_MENU_NO_CLEAR) { Clear-Host }
  Write-Host "==== Gestor SaaS  Backup & Restore ====" -ForegroundColor Yellow
  Write-Host "0) Testar ambiente (pré-cheque)"
  Write-Host "1) Backup do BANCO (Supabase via Session Pooler)"
  Write-Host "2) Backup da PASTA do projeto (APP)"
  Write-Host "3) Backup COMPLETO (Banco + App)"
  Write-Host "4) RESTORE do .dump MAIS RECENTE (pg_restore) [Recomendado]"
  Write-Host "5) RESTORE via schema_*.sql + data_*.sql (psql)"
  Write-Host "6) Verificar ÚLTIMO RESTORE (comparar stats origem x destino)"
  Write-Host "T) RESTORE DE TESTE (cria banco temp, verifica e pergunta se apaga)"
  Write-Host "L) Listar últimos arquivos de backup"
  Write-Host "O) Abrir pasta de backups no Explorer"
  Write-Host "R) Rotacionar backups agora"
  Write-Host "D) Dry-run do restore (listar conteúdo do dump)"
  Write-Host "F) Ver espaço livre da unidade"
  Write-Host "C) Alterar retenção (dias)  atual: $RetentionDays"
  Write-Host "G) Git: publicar scripts (ops/backup) no repo (sem dumps/segredos)"
  Write-Host "H) Ajuda rápida   |  I) Manual detalhado"
  Write-Host "X) Sair"
  Write-Host "Log desta sessão: $LOG_PATH"
  Write-Host "========================================"
}

do {
  Show-Menu
  $op = Read-Host "Escolha uma opção"
  try {
    switch ($op) {
      '0' { PreFlight; Wait-Enter }
      '1' { Do-BackupDb; Wait-Enter }
      '2' { Do-BackupApp; Wait-Enter }
      '3' { Do-BackupFull; Wait-Enter }
      '4' { Do-Restore-Dump; Wait-Enter }
      '5' { Do-Restore-Sql; Wait-Enter }
      '6' { Do-Verify; Wait-Enter }
      'T' { Do-Restore-Test; Wait-Enter }
      'L' { List-Backups; Wait-Enter }
      'O' { Open-Backups; Wait-Enter }
      'R' { Rotate-Backups-Now -Days $RetentionDays; Wait-Enter }
      'D' { DryRun-Restore; Wait-Enter }
      'F' { Disk-FreeInfo; Wait-Enter }
      'C' { Change-Retention; Wait-Enter }
      'G' { Git-PublishOps; Wait-Enter }
      'H' { Show-HelpQuick; Wait-Enter }
      'I' { Show-HelpDetailed; Wait-Enter }
      'X' { break }
      'x' { break }
      default { Write-Host "Opção inválida." -ForegroundColor Red; Wait-Enter }
    }
  } catch {
    Write-Host ("Erro: " + $_.Exception.Message) -ForegroundColor Red
    Wait-Enter
  }
} while ($true)

try { Stop-Transcript | Out-Null } catch {}
