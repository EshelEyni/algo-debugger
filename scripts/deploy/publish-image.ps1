# Builds the Docker image from the repository root and pushes it to Docker Hub. Does not deploy to AWS.
[CmdletBinding()]
param(
    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$repositoryRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))

function Invoke-DockerStep {
    param([Parameter(Mandatory = $true)][string[]]$Arguments)

    Write-Host ('> docker ' + ($Arguments -join ' '))
    if ($DryRun) { return }

    & docker @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw ('Docker command failed with exit code ' + $LASTEXITCODE + '. Stopping before the next step.')
    }
}

if (-not $DryRun -and -not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw 'Docker CLI was not found. Install/start Docker Desktop and sign in with docker login.'
}

Push-Location -LiteralPath $repositoryRoot
try {
    Write-Host ('Repository: ' + $repositoryRoot)
    Invoke-DockerStep -Arguments @('build', '-t', 'algo-debugger', '.')
    Invoke-DockerStep -Arguments @('tag', 'algo-debugger', 'esheleyni/algo-debugger:latest')
    Invoke-DockerStep -Arguments @('push', 'esheleyni/algo-debugger:latest')

    if ($DryRun) {
        Write-Host 'Dry run complete. No Docker commands were executed.'
    } else {
        Write-Host 'Published esheleyni/algo-debugger:latest. AWS has not been redeployed.'
        Write-Host 'To deploy it, run: npm run deploy:restart'
    }
} finally {
    Pop-Location
}
