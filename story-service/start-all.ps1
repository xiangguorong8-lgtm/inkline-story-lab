$ErrorActionPreference = 'Stop'

$storyRoot = $PSScriptRoot
$qaDir = Join-Path $storyRoot 'qa'
$nodeCandidates = @(
    'C:\Users\Administrator\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe',
    'node.exe'
)
$nodeExe = $nodeCandidates | Where-Object {
    if ($_ -eq 'node.exe') {
        Get-Command $_ -ErrorAction SilentlyContinue
    } else {
        Test-Path -LiteralPath $_
    }
} | Select-Object -First 1

if (-not $nodeExe) {
    throw 'Node.js not found. Install Node.js 20 or newer first.'
}

New-Item -ItemType Directory -Path $qaDir -Force | Out-Null

$serverReady = $false
try {
    $response = Invoke-WebRequest -Uri 'http://127.0.0.1:8080' -UseBasicParsing -TimeoutSec 2
    $serverReady = $response.StatusCode -eq 200
} catch {
    $serverReady = $false
}

if (-not $serverReady) {
    Start-Process `
        -FilePath $nodeExe `
        -ArgumentList (Join-Path $storyRoot 'tools\serve.js') `
        -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $qaDir 'server.log') `
        -RedirectStandardError (Join-Path $qaDir 'server-error.log')
}

$botProcesses = @(
    Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" |
        Where-Object { $_.CommandLine -like '*story-service*tools*telegram-intake.js*' }
)

if ($botProcesses.Count -eq 0) {
    Start-Process `
        -FilePath $nodeExe `
        -ArgumentList (Join-Path $storyRoot 'tools\telegram-intake.js') `
        -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $qaDir 'telegram.log') `
        -RedirectStandardError (Join-Path $qaDir 'telegram-error.log')
}

$tunnelLog = Join-Path $qaDir 'tunnel.log'
$cloudflared = Join-Path $storyRoot 'tools\cloudflared.exe'
Start-Process `
    -FilePath $cloudflared `
    -ArgumentList @(
        'tunnel',
        '--url', 'http://127.0.0.1:8080',
        '--protocol', 'http2',
        '--no-autoupdate'
    ) `
    -WindowStyle Hidden `
    -RedirectStandardOutput $tunnelLog `
    -RedirectStandardError (Join-Path $qaDir 'tunnel-error.log')

$publicUrl = $null
for ($attempt = 0; $attempt -lt 30; $attempt++) {
    Start-Sleep -Milliseconds 500
    if (Test-Path -LiteralPath $tunnelLog) {
        $match = Select-String `
            -LiteralPath $tunnelLog `
            -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' |
            Select-Object -First 1
        if ($match) {
            $publicUrl = $match.Matches[0].Value
            break
        }
    }
}

Write-Output "Local:  http://127.0.0.1:8080"
if ($publicUrl) {
    Write-Output "Public: $publicUrl"
} else {
    Write-Output "Tunnel is starting. Check story-service\qa\tunnel.log for the public URL."
}
Write-Output "Telegram: https://t.me/InklineStoryBot"
