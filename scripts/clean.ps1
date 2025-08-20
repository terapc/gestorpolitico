if (Test-Path ".next") { Remove-Item -Recurse -Force ".next" }

$swc = Join-Path $env:LOCALAPPDATA "next-swc"
if (Test-Path $swc) { Remove-Item -Recurse -Force $swc }

if (Test-Path "node_modules") { Remove-Item -Recurse -Force "node_modules" }
if (Test-Path "package-lock.json") { Remove-Item -Force "package-lock.json" }

& "$env:ProgramFiles\nodejs\npm.cmd" cache clean --force
& "$env:ProgramFiles\nodejs\npm.cmd" install