if (Test-Path ".next") { Remove-Item -Recurse -Force ".next" }
 = Join-Path C:\Users\note01\AppData\Local "next-swc"; if (Test-Path ) { Remove-Item -Recurse -Force  }
if (Test-Path "node_modules") { Remove-Item -Recurse -Force "node_modules" }
if (Test-Path "package-lock.json") { Remove-Item -Force "package-lock.json" }
& "C:\Program Files\nodejs\npm.cmd" cache clean --force
& "C:\Program Files\nodejs\npm.cmd" install