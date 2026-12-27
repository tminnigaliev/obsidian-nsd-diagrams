# Render samples and take a PNG screenshot of each with headless Edge.
param([string]$Out = "$env:TEMP\nsd-test", [int]$W = 1300, [int]$H = 1400)
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
node "$here\run.js" $Out
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
Get-ChildItem "$Out\*.html" | Where-Object { $_.Name -ne 'gallery.html' } | ForEach-Object {
  $png = $_.FullName -replace '\.html$', '.png'
  $url = "file:///" + ($_.FullName -replace '\\', '/')
  Start-Process -Wait -FilePath $edge -ArgumentList "--headless=new", "--disable-gpu", "--hide-scrollbars", "--window-size=$W,$H", "--screenshot=`"$png`"", "`"$url`""
}
Get-ChildItem "$Out\*.png" | Select-Object Name, Length
