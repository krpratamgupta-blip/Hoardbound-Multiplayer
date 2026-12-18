param([string]$Wrangler='wrangler.cmd',[string]$Name='hoardbound-multiplayer')
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
if($Name -cne 'hoardbound-multiplayer'){throw 'Invalid Worker name'}
$dir=Join-Path $PSScriptRoot '.private'
New-Item -ItemType Directory -Path $dir -Force | Out-Null
$path=Join-Path $dir 'host.dat'
if(!(Test-Path -LiteralPath $path)){
    $b=[byte[]]::new(32)
    [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b)
    $random=[BitConverter]::ToString($b).Replace('-','').ToLowerInvariant()
    ConvertTo-SecureString -String $random -AsPlainText -Force | ConvertFrom-SecureString | Set-Content -LiteralPath $path -Encoding Ascii
}
$protected=Get-Content -LiteralPath $path -TotalCount 1 | ConvertTo-SecureString
$key=[Net.NetworkCredential]::new('', $protected).Password
$sha=[Security.Cryptography.SHA256]::Create()
$digest=[BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($key))).Replace('-','').ToLowerInvariant()
& node.exe test.mjs
if($LASTEXITCODE){throw 'Game tests failed'}
& node.exe build.mjs
if($LASTEXITCODE){throw 'Page assembly failed'}
$outputLines = & $Wrangler deploy --name $Name --var "HOST_HASH:$digest" --keep-vars | Tee-Object -Variable deployLog
$outputLines | Write-Host
if($LASTEXITCODE){throw 'Worker deployment failed'}
if(($deployLog -join ' ') -notmatch ('https://' + [regex]::Escape($Name) + '\.[a-z0-9-]+\.workers\.dev')){
    throw 'No workers.dev address found. Verify the Worker address before opening the online booth.'
}
$Matches[0] | Set-Content -LiteralPath (Join-Path $dir 'site.txt') -Encoding Ascii
