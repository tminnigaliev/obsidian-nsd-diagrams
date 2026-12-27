# Build the plugin (main.js in the repository root) and, optionally, install it into vaults.
#   .\build.ps1                                  -> builds main.js
#   .\build.ps1 -Vaults "D:\Notes", "E:\Work"   -> builds and copies main.js, manifest.json, styles.css
#                                                   into <vault>\.obsidian\plugins\nsd-diagrams
param([string[]]$Vaults)
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
node "$here\tools\pack-profiles.js"   # profiles/template-*.md -> src/bundled-profiles.js
if ($LASTEXITCODE -ne 0) { throw "pack-profiles failed" }
Push-Location $env:TEMP   # the npx cache stays outside the repository
try {
  npx --yes esbuild@0.24.0 "$here\src\main.js" --bundle --format=cjs --platform=browser --target=es2020 --external:obsidian --outfile="$here\main.js" --log-level=warning
  if ($LASTEXITCODE -ne 0) { throw "esbuild failed" }
} finally { Pop-Location }
Write-Host "built -> $here\main.js"
foreach ($v in $Vaults) {
  $dst = Join-Path (Resolve-Path $v) ".obsidian\plugins\nsd-diagrams"
  New-Item -ItemType Directory -Force $dst | Out-Null
  Copy-Item "$here\main.js", "$here\manifest.json", "$here\styles.css" $dst -Force
  Write-Host "installed -> $dst"
}
