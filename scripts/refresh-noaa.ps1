param([datetime]$ThroughDate = [datetime]::UtcNow.Date)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$stations = @(
  @{ id = 'west-papua'; name = 'West Papua'; file = 'west_papua' },
  @{ id = 'southeast-sulawesi'; name = 'South East Sulawesi'; file = 'southeast_sulawesi' },
  @{ id = 'central-gbr'; name = 'Central GBR'; file = 'gbr_central' },
  @{ id = 'northwestern-cuba'; name = 'Northwestern Cuba'; file = 'northwestern_cuba' }
)
$output = @()
foreach ($station in $stations) {
  $url = 'https://coralreefwatch.noaa.gov/product/vs/data/' + $station.file + '.txt'
  $response = Invoke-WebRequest -UseBasicParsing -Uri $url
  $daily = New-Object 'System.Collections.Generic.List[object]'
  foreach ($line in ($response.Content -split '\r?\n')) {
    if ($line -notmatch '^\d{4}\s+\d{2}\s+\d{2}\s') { continue }
    $v = $line.Trim() -split '\s+'
    if ($v.Count -ne 10) { continue }
    $date = '{0}-{1}-{2}' -f $v[0], $v[1], $v[2]
    if ($date -gt $ThroughDate.ToString('yyyy-MM-dd')) { continue }
    $sst = [double]::Parse($v[5], [Globalization.CultureInfo]::InvariantCulture)
    $dhw = [double]::Parse($v[8], [Globalization.CultureInfo]::InvariantCulture)
    if ($sst -lt -2 -or $sst -gt 45 -or $dhw -lt 0 -or $dhw -gt 100) { continue }
    $daily.Add([pscustomobject]@{ date = $date; sst = $sst; dhw = $dhw })
  }
  if (!$daily.Count) { throw ('No valid NOAA data for ' + $station.id) }
  $latest = $daily[-1]
  $cutoff = [datetime]::ParseExact($latest.date.Substring(0,7) + '-01', 'yyyy-MM-dd', $null).AddMonths(-23).ToString('yyyy-MM-dd')
  $months = @($daily | Where-Object { $_.date -ge $cutoff } | Group-Object { $_.date.Substring(0,7) } | ForEach-Object {
    $average = ($_.Group | Measure-Object sst -Average).Average
    $maximum = ($_.Group | Measure-Object dhw -Maximum).Maximum
    [ordered]@{ month = $_.Name; days = $_.Count; sst = [math]::Round($average, 2); dhw = [math]::Round($maximum, 2) }
  })
  $output += [ordered]@{ id = $station.id; name = $station.name; source = $url; latest = $latest; months = $months }
}
$json = ConvertTo-Json -InputObject @($output) -Depth 8
[IO.File]::WriteAllText((Join-Path $root 'src/data/reef-heat.json'), $json + [Environment]::NewLine, (New-Object Text.UTF8Encoding($false)))
