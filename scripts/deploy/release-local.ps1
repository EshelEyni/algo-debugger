# npm run deploy           builds and pushes the Docker image, then redeploys AWS.
# npm run deploy:restart   only the last step: AWS pulls the latest image and restarts the site.
[CmdletBinding()]
param(
    [switch]$RedeployOnly
)

$ErrorActionPreference = 'Stop'
$repositoryRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '../..')).ProviderPath

$sshKey = Join-Path $env:USERPROFILE 'Documents\AWS\esheleyni_aws_server.pem'
if (!(Test-Path -LiteralPath $sshKey -PathType Leaf)) {
    throw "SSH key missing: $sshKey"
}

$npm = Get-Command npm.cmd -ErrorAction Stop
$ssh = Get-Command ssh.exe -ErrorAction Stop
$server = 'ubuntu@ec2-51-84-165-110.il-central-1.compute.amazonaws.com'

Push-Location -LiteralPath $repositoryRoot
try {
    if (!$RedeployOnly) {
        & $npm.Source run docker:publish
        if ($LASTEXITCODE -ne 0) { throw "Docker publish failed (exit $LASTEXITCODE)." }
    }

    # Send the redeploy script as base64, so Windows line endings and quoting can't break it.
    # The server writes it to a temp file and runs it as root.
    $script = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'server-redeploy.sh')).Replace("`r`n", "`n")
    $encoded = [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($script))
    $remote = "f=`$(mktemp) && echo $encoded | base64 -d > `$f && sudo -n bash `$f; rc=`$?; rm -f `$f; exit `$rc"

    Write-Host "Redeploying on $server"
    & $ssh.Source -T -o BatchMode=yes -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes `
        -i $sshKey $server $remote
    if ($LASTEXITCODE -ne 0) { throw "SSH deployment failed (exit $LASTEXITCODE)." }

    Write-Host 'Done: https://algo-debugger.esheleyni.com'
} finally {
    Pop-Location
}
