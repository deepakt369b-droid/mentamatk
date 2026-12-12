#!/usr/bin/env pwsh
# deploy-homedroid-artifact.ps1
# Builds a node-server artifact on Windows and stages it for atomic Homedroid deploy.
# Usage: .\scripts\deploy-homedroid-artifact.ps1 -PhoneHost 192.168.0.156 -PhonePort 8022

param(
  [string]$PhoneHost = "192.168.0.156",
  [int]$PhonePort = 8022,
  [string]$ProjectRoot = (Resolve-Path "."),
  [string]$StagingDir = Join-Path $ProjectRoot ".output-staging",
  [string]$RemoteHome = "~",
  [string]$RemoteMentaDir = "/srv/menta"
)

$ErrorActionPreference = "Stop"

Write-Host "==> Step 1: Clean staging directory" -ForegroundColor Cyan
if (Test-Path $StagingDir) { Remove-Item -Recurse -Force $StagingDir }
New-Item -ItemType Directory -Path $StagingDir | Out-Null

Write-Host "==> Step 2: Build node-server preset (NITRO_PRESET=node-server)" -ForegroundColor Cyan
$env:NITRO_PRESET = "node-server"
npm run build | Out-String

Write-Host "==> Step 3: Verify build artifacts exist" -ForegroundColor Cyan
$required = @(
  Join-Path $ProjectRoot ".output/server/index.mjs",
  Join-Path $ProjectRoot ".output/public/assets/index-*.js",
  Join-Path $ProjectRoot ".output/public/images/leadership/leader-1.webp",
  Join-Path $ProjectRoot ".output/public/images/leadership/leader-2.webp",
  Join-Path $ProjectRoot ".output/public/images/leadership/leader-3.webp",
  Join-Path $ProjectRoot ".output/public/images/leadership/leader-4.webp"
)
foreach ($pattern in $required) {
  $files = Get-ChildItem -Path $pattern -ErrorAction SilentlyContinue
  if (-not $files) {
    Write-Error "Missing build artifact matching: $pattern"
  }
}
Write-Host "   All required artifacts present." -ForegroundColor Green

Write-Host "==> Step 4: Stage .output/ for atomic swap" -ForegroundColor Cyan
# Copy .output/ into staging (preserves directory structure)
Copy-Item -Path Join-Path $ProjectRoot ".output" -Destination $StagingDir -Recurse -Force

Write-Host "==> Step 5: Transfer staging archive to phone" -ForegroundColor Cyan
$archive = Join-Path $ProjectRoot "homedroid-artifact.tar.gz"
if (Test-Path $archive) { Remove-Item $archive -Force }
# Use tar to create a single archive for reliable SCP transfer
tar -czf $archive -C $ProjectRoot ".output-staging"

scp -P $PhonePort $archive "$env:USER@$PhoneHost:$RemoteHome/homedroid-artifact.tar.gz" | Out-String
Write-Host "   Transfer complete." -ForegroundColor Green

Write-Host "==> Step 6: Atomic deploy on phone (staging dir -> swap -> restart)" -ForegroundColor Cyan
$deployScript = @"
set -e
REMOTE_HOME=$RemoteHome
MENTA_DIR=$RemoteMentaDir
STAGING=\$REMOTE_HOME/homedroid-staging

# Extract to staging directory
rm -rf \$STAGING
mkdir -p \$STAGING
tar xzf \$REMOTE_HOME/homedroid-artifact.tar.gz -C \$STAGING
mv \$STAGING/.output \$STAGING/menta-output

# Create target directory if missing
mkdir -p \$MENTA_DIR

# Atomic swap: move current to backup, move staging into place
if [ -d \$MENTA_DIR/.output ]; then
  mv \$MENTA_DIR/.output \$MENTA_DIR/.output.bak-\$(date +%s)
fi
mv \$STAGING/menta-output \$MENTA_DIR/.output

# Cleanup
rm -rf \$STAGING \$MENTA_DIR/.output.bak-* \$REMOTE_HOME/homedroid-artifact.tar.gz

echo "Deploy complete. Restart server via Homedroid Deploy dashboard."
"@

ssh -P $PhonePort "$env:USER@$PhoneHost" "$deployScript" | Out-String
Write-Host "==> Done. Restart the Node.js server in Homedroid Deploy dashboard." -ForegroundColor Green
