param(
  [string]$Output = (Join-Path $env:TEMP 'yushi-chibi-fx.exe')
)
$ErrorActionPreference = 'Stop'
$csc = Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$units = (Get-ChildItem -LiteralPath $PSScriptRoot -Filter '*.cs').FullName
& $csc /nologo /optimize+ /unsafe+ /platform:x64 /target:exe "/out:$Output" $units
if ($LASTEXITCODE -ne 0) { throw "Compiler returned $LASTEXITCODE" }
Write-Output $Output
