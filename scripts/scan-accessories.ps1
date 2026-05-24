param([switch]$IncludeUnsupported)

$provider = Join-Path $PSScriptRoot 'windows-battery-provider.ps1'
if ($IncludeUnsupported) {
  & $provider -Mode accessory -IncludeUnsupported
} else {
  & $provider -Mode accessory
}
