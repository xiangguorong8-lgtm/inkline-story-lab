$ErrorActionPreference = 'Stop'

$repoRoot = Split-Path $PSScriptRoot -Parent | Split-Path -Parent
$sitePath = Join-Path $repoRoot 'story-service\site'
$temporaryBranch = 'gh-pages-deploy-' + (Get-Date -Format 'yyyyMMddHHmmss')
$gh = 'C:\Program Files\GitHub CLI\gh.exe'
$repo = 'xiangguorong8-lgtm/inkline-story-lab'

Push-Location $repoRoot
try {
    $currentBranch = git branch --show-current
    if ($currentBranch -ne 'main') {
        throw 'Switch to the main branch before deploying.'
    }
    if (git status --porcelain) {
        throw 'Commit the working tree before deploying.'
    }
    if (-not (Test-Path -LiteralPath $sitePath)) {
        throw "Site directory not found: $sitePath"
    }

    git subtree split --prefix story-service/site -b $temporaryBranch
    git push origin "${temporaryBranch}:gh-pages" --force
    git branch -D $temporaryBranch

    & $gh api --method POST "repos/$repo/pages/builds" | Out-Null
    Write-Output 'Pages build requested.'
    Write-Output "https://xiangguorong8-lgtm.github.io/inkline-story-lab/"
} finally {
    Pop-Location
}
