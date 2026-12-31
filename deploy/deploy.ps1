# Deploy sudo studio to the server (run from the repo root):
#   powershell -ExecutionPolicy Bypass -File deploy\deploy.ps1           # build + deploy
#   powershell -ExecutionPolicy Bypass -File deploy\deploy.ps1 -SkipBuild
# Needs SSH key access to root@87.248.131.234:9011.
# The server's backend/.env, backend/data (SQLite) and backend/uploads are never touched;
# the database is backed up to backend/backups/ before each deploy.
param([switch]$SkipBuild)
$ErrorActionPreference = "Stop"
$Server = "root@87.248.131.234"; $Port = 9011; $Remote = "/opt/sudostudio"
$Root = Split-Path -Parent $PSScriptRoot
$Tmp = Join-Path $env:TEMP "sudostudio-deploy"
$OutputEncoding = New-Object System.Text.UTF8Encoding $false   # no BOM on what we pipe to ssh
Set-Location $Root

function Invoke-Native([string]$what, [scriptblock]$cmd) {
    & $cmd
    if ($LASTEXITCODE -ne 0) { throw "$what failed (exit $LASTEXITCODE)" }
}

if (-not $SkipBuild) {
    Write-Host "== building the site"
    $env:NEXT_PUBLIC_API_URL = "https://api.sudostudio.ir"; $env:NEXT_TELEMETRY_DISABLED = "1"
    if (Test-Path .next) { Remove-Item -Recurse -Force .next }
    Invoke-Native "next build" { npm run build }
}
if (-not (Test-Path .next\standalone\server.js)) { throw "no .next\standalone - run without -SkipBuild" }

Write-Host "== packaging"
if (Test-Path $Tmp) { Remove-Item -Recurse -Force $Tmp }
$web = Join-Path $Tmp "web"
New-Item -ItemType Directory -Force "$web\.next\static" | Out-Null
Copy-Item .next\standalone\* $web -Recurse -Force
Copy-Item .next\standalone\.next $web -Recurse -Force
Copy-Item .next\static\* "$web\.next\static" -Recurse -Force
# the standalone output may already hold a partial public/ (files traced at build time,
# e.g. the logo the OG image reads): merge into it, or public would end up in public/public
New-Item -ItemType Directory -Force "$web\public" | Out-Null
Copy-Item public\* "$web\public" -Recurse -Force
$sharpWin = Join-Path $web "node_modules\@img\sharp-win32-x64"
if (Test-Path $sharpWin) { Remove-Item -Recurse -Force $sharpWin }
Invoke-Native "tar web" { tar -czf "$Tmp\web.tgz" -C $web . }
Invoke-Native "tar src" { tar -czf "$Tmp\src.tgz" --exclude=./node_modules --exclude=./.next --exclude=./.git --exclude=./.claude `
    --exclude=./backend/data --exclude=./backend/uploads --exclude=./backend/backups --exclude=./backend/.venv `
    --exclude=./backend/.env --exclude=__pycache__ --exclude=./.env.local -C $Root . }

Write-Host "== uploading"
Invoke-Native "scp" { scp -q -o BatchMode=yes -P $Port "$Tmp\web.tgz" "$Tmp\src.tgz" "${Server}:/tmp/" }

Write-Host "== releasing"
$script = @"
set -e
cd $Remote
mkdir -p backend/backups
[ -f backend/data/sudo.db ] && cp backend/data/sudo.db backend/backups/sudo-`$(date +%Y%m%d-%H%M%S).db
ls -1t backend/backups/*.db 2>/dev/null | tail -n +11 | xargs -r rm -f
tar -xzf /tmp/src.tgz -C $Remote 2>/dev/null
rm -rf deploy/web.new && mkdir -p deploy/web.new && tar -xzf /tmp/web.tgz -C deploy/web.new 2>/dev/null
rm -rf deploy/web && mv deploy/web.new deploy/web
rm -f /tmp/src.tgz /tmp/web.tgz
find . -path ./deploy/web -prune -o -path ./backend/data -prune -o -type f \( -name '*.yml' -o -name 'Dockerfile' -o -name '*.Dockerfile' -o -name '*.py' -o -name '*.txt' \) -print0 | xargs -0 sed -i 's/\r`$//'
docker compose up -d --build 2>&1 | grep -E 'Built|Started|Running|rror' || true
sleep 5
docker compose ps --format '{{.Name}} {{.Status}}'
echo "api: `$(curl -s http://127.0.0.1:8300/api/health)"
echo "web: `$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:3300/)"
docker image prune -f --filter label=com.docker.compose.project=sudostudio >/dev/null
"@
$script = $script -replace "`r", ""
Invoke-Native "remote release" { $script | ssh -o BatchMode=yes -p $Port $Server "sed '1s/^\xEF\xBB\xBF//' | bash -s" }
Remove-Item -Recurse -Force $Tmp
Write-Host "== done: https://sudostudio.ir"
