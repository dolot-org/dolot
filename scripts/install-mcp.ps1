[CmdletBinding()]
param(
    [string]$Url = $env:DOTLO_URL,
    [switch]$ReadOnly,
    [switch]$NoBrowser,
    [switch]$NoLogin,
    [switch]$FromSource,
    [ValidateSet('codex', 'claude-code', 'cursor', 'claude-desktop', 'vs-code')]
    [string]$Agent
)

$ErrorActionPreference = 'Stop'
$cli = @('install')
if ($NoLogin) {
    if ($PSBoundParameters.ContainsKey('Url') -or $ReadOnly -or $NoBrowser) {
        throw 'NoLogin cannot be combined with Url, ReadOnly or NoBrowser'
    }
    $cli += '--no-login'
} else {
    if (-not $Url) { $Url = Read-Host 'Dotlo instance URL' }
    if (-not $Url) { throw 'Enter the address of your Dotlo instance' }
    $cli += @('--url', $Url)
    if ($ReadOnly) { $cli += '--read-only' }
    if ($NoBrowser) { $cli += '--no-browser' }
}
if ($Agent) { $cli += @('--agent', $Agent) }

$workdir = Join-Path ([System.IO.Path]::GetTempPath()) ('dotlo-mcp-' + [guid]::NewGuid())
$binDir = Join-Path $workdir 'bin'
$exe = Join-Path $binDir 'dotlo-mcp.exe'
$exitCode = 1

try {
    New-Item -ItemType Directory -Path $binDir | Out-Null
    if ($FromSource) {
        $source = Join-Path (Split-Path -Parent $PSScriptRoot) 'mcp'
        if (-not (Test-Path -LiteralPath (Join-Path $source 'Cargo.toml'))) {
            throw 'Run FromSource from a Dotlo checkout'
        }
        & cargo.exe install --locked --path $source --root $workdir
        if ($LASTEXITCODE -ne 0) { throw 'Could not build Dotlo MCP from source' }
    } else {
        $architecture = $env:PROCESSOR_ARCHITECTURE
        if ($env:PROCESSOR_ARCHITEW6432) { $architecture = $env:PROCESSOR_ARCHITEW6432 }
        if ($architecture -ne 'AMD64') {
            throw 'The prebuilt Dotlo MCP executable requires Windows x64. Use FromSource from a Dotlo checkout'
        }
        $tag = $env:DOTLO_MCP_RELEASE
        if (-not $tag) { $tag = 'mcp-v0.1.0' }
        if ($tag -cnotmatch '^mcp-v[0-9][A-Za-z0-9.-]*$') {
            throw 'Set DOTLO_MCP_RELEASE to an MCP release tag'
        }
        $base = "https://github.com/dolot-org/dolot/releases/download/$tag"
        $asset = 'dotlo-mcp-windows-x64.exe'
        $sums = Join-Path $workdir 'SHA256SUMS'
        try {
            Invoke-WebRequest -UseBasicParsing -Uri "$base/SHA256SUMS" -OutFile $sums
        } catch {
            throw "Could not fetch $tag from GitHub. Use FromSource from a Dotlo checkout"
        }

        $pattern = '^([A-Fa-f0-9]{64})\s+\*?' + [regex]::Escape($asset) + '\s*$'
        $checksums = @(
            foreach ($line in Get-Content -LiteralPath $sums) {
                if ($line -match $pattern) { $Matches[1] }
            }
        )
        if ($checksums.Count -ne 1) { throw "The release has no unique SHA-256 checksum for $asset" }
        Invoke-WebRequest -UseBasicParsing -Uri "$base/$asset" -OutFile $exe
        if ((Get-FileHash -LiteralPath $exe -Algorithm SHA256).Hash -ine $checksums[0]) {
            throw "SHA-256 mismatch for $asset"
        }
    }
    & $exe @cli
    $exitCode = $LASTEXITCODE
} finally {
    if (Test-Path -LiteralPath $workdir) { Remove-Item -LiteralPath $workdir -Recurse -Force }
}
exit $exitCode
