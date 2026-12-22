param([string[]]$RegionIds = @())
# Refresh the small, attributed OBIS samples used when the live service is unavailable.
$ErrorActionPreference = 'Stop'
$regions = node --input-type=module -e "import {regions} from './src/data/regions.js'; console.log(JSON.stringify(regions.map(({id,bounds})=>({id,bounds}))))" | ConvertFrom-Json
$path=Join-Path (Get-Location) 'src/data/obis-samples.json'
$output = @{}
if ($RegionIds.Count -and (Test-Path -LiteralPath $path)) {
  $existing=Get-Content -LiteralPath $path -Raw | ConvertFrom-Json
  foreach ($property in $existing.PSObject.Properties) { $output[$property.Name]=$property.Value }
}
if ($RegionIds.Count) { $regions=@($regions | Where-Object { $_.id -in $RegionIds }) }
foreach ($region in $regions) {
  $b=$region.bounds
  $polygon="POLYGON (($($b[0]) $($b[1]),$($b[2]) $($b[1]),$($b[2]) $($b[3]),$($b[0]) $($b[3]),$($b[0]) $($b[1])))"
  $uri='https://api.obis.org/v3/occurrence?geometry='+[uri]::EscapeDataString($polygon)+'&size=500'
  $response=Invoke-RestMethod -Uri $uri -TimeoutSec 45
  $seen=@{}
  $records=@()
  foreach ($r in $response.results) {
    $license=$r.license
    if ($license -eq 'CC BY 4.0') { $license='https://creativecommons.org/licenses/by/4.0/' }
    if ($r.dropped -or $r.absence -or -not $r.species -or -not $r.dataset_id -or
        $license -notmatch '^https?://creativecommons.org/(licenses/by/4.0|publicdomain/zero/1.0)(/legalcode)?/?$' -or $seen.ContainsKey($r.species)) { continue }
    $seen[$r.species]=$true
    $records+=@{
      id=$r.id; name=$r.species; lat=[math]::Round([double]$r.decimalLatitude,1)
      lon=[math]::Round([double]$r.decimalLongitude,1); date=$r.eventDate
      dataset=$(if ($r.datasetName) { $r.datasetName } else { 'OBIS dataset ' + $r.dataset_id })
      datasetId=$r.dataset_id; license=$license
    }
    if ($records.Count -ge 8) { break }
  }
  $output[$region.id]=@{ records=$records }
}
[IO.File]::WriteAllText($path,($output | ConvertTo-Json -Depth 8),[Text.UTF8Encoding]::new($false))
Write-Output 'Updated attributed OBIS samples.'
