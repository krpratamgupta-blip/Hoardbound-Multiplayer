param([switch]$PairBrowser)
$ErrorActionPreference='Stop'
$dir=Join-Path $PSScriptRoot '.private'
if(!(Test-Path -LiteralPath (Join-Path $dir 'site.txt'))){
    Write-Host 'No online booth is configured yet. Open index.html for offline practice.'
    exit 1
}
$site=Get-Content -LiteralPath (Join-Path $dir 'site.txt') -TotalCount 1
if ($site -cne 'https://hoardbound-multiplayer.krpratamgupta.workers.dev') {throw 'Unexpected booth address'}
$protected=Get-Content -LiteralPath (Join-Path $dir 'host.dat') -TotalCount 1 | ConvertTo-SecureString
$key=[Net.NetworkCredential]::new('', $protected).Password
$pass=Invoke-RestMethod -Method POST -Uri "$site/issue" -MaximumRedirection 0 -Headers @{Authorization="Bearer $key"} -UseBasicParsing
if($pass -notmatch '^[a-f0-9]{32}$'){throw 'No valid invitation received'}
if ($PairBrowser) {
    Add-Type -AssemblyName System.Windows.Forms
    $window = New-Object System.Windows.Forms.Form
    $window.Text = 'Hoardbound - Renew host access'
    $window.StartPosition = 'CenterScreen'
    $window.ClientSize = '550,140'
    $window.FormBorderStyle = 'FixedDialog'
    $window.MaximizeBox = $false
    $instructions = New-Object System.Windows.Forms.Label
    $instructions.SetBounds(16,14,522,50)
    $instructions.Text = "Paste this private link into the Chrome profile you use for Cloudflare within 90 seconds.`r`nIt grants host controls. Do not share it or show it on the player screen."
    $link = New-Object System.Windows.Forms.TextBox
    $link.SetBounds(16,64,518,24)
    $link.ReadOnly = $true
    $link.Text = "$site/open#$pass"
    $copy = New-Object System.Windows.Forms.Button
    $copy.SetBounds(16,96,180,30)
    $copy.Text = 'Copy private link'
    $copy.Add_Click({
        $link.SelectAll()
        $link.Copy()
        $copy.Text = 'Copied - paste in Chrome'
    })
    $window.Controls.AddRange(@($instructions, $link, $copy))
    $timer = New-Object System.Windows.Forms.Timer
    $timer.Interval = 90000
    $timer.Add_Tick({$window.Close()})
    $timer.Start()
    try { [void]$window.ShowDialog() } finally { $timer.Dispose(); $window.Dispose() }
} else {
    Start-Process "$site/open#$pass"
}
Write-Output "Second screen $site/right"
Write-Output "Phone controllers $site/join"
