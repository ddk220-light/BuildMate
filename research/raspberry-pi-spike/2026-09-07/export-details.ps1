$ErrorActionPreference = 'Stop'
$exportRoot = $PSScriptRoot
$selection = Get-Content -Raw -LiteralPath "$exportRoot/selection.json" | ConvertFrom-Json
$listing = Get-Content -Raw -LiteralPath "$exportRoot/candidate-listings.json" | ConvertFrom-Json
$detailDir = "$exportRoot/raw-products"
New-Item -ItemType Directory -Path $detailDir -Force | Out-Null
$items = @()
foreach ($group in $selection.groups.PSObject.Properties) {
    foreach ($id in $group.Value) {
        $items += [pscustomobject]@{id=$id; group=$group.Name}
    }
}
$entries = @()
foreach ($item in $items) {
    $detailPath = "$detailDir/$($item.id).json"
    if (Test-Path -LiteralPath $detailPath) {
        $entry = Get-Content -Raw -LiteralPath $detailPath | ConvertFrom-Json
    } else {
        # 13 seconds between calls stays below Adafruit's 5 requests/minute limit.
        Start-Sleep -Seconds 13
        $endpoint = "https://www.adafruit.com/api/product/$($item.id)"
        $raw = Invoke-RestMethod -Uri $endpoint -TimeoutSec 30
        if ([string]$raw.product_id -ne [string]$item.id) { throw "Unexpected product ID for $($item.id)" }
        $listingItem = $listing.products | Where-Object product_id -EQ $item.id | Select-Object -First 1
        $stock = [string]$raw.product_stock
        $stockNumber = 0
        $stockState = 'unknown'
        $reportedQuantity = $null
        if ($stock -eq 'in stock') { $stockState = 'in_stock' }
        elseif ([int]::TryParse($stock, [ref]$stockNumber)) {
            if ($stockNumber -gt 0) { $stockState = 'in_stock'; $reportedQuantity = $stockNumber }
            elseif ($stockNumber -eq 0) { $stockState = 'out_of_stock'; $reportedQuantity = 0 }
            else { $stockState = 'unresolved_negative_code' }
        }
        $description = [string]$raw.products_description
        $plain = $description -replace '(?i)<br\s*/?>|</p>|</li>|</h[1-6]>', "`n"
        $plain = [System.Net.WebUtility]::HtmlDecode(($plain -replace '<[^>]+>', ''))
        $entry = [pscustomobject]@{
            retailer='Adafruit'
            source_url=$endpoint
            fetched_at=[DateTime]::UtcNow.ToString('o')
            product_group=$item.group
            availability_interpretation=$stockState
            reported_stock_quantity=$reportedQuantity
            description_text=$plain.Trim()
            catalog_listing=$listingItem
            raw_product=$raw
        }
        $entry | ConvertTo-Json -Depth 40 | Set-Content -LiteralPath $detailPath -Encoding utf8
    }
    $entries += $entry
    Write-Output ("Fetched {0}/{1}: {2} {3}" -f $entries.Count,$items.Count,$item.id,$entry.raw_product.product_name)
}
$result = [pscustomobject]@{
    schema_version='1.0'
    assembled_at=[DateTime]::UtcNow.ToString('o')
    listing_fetched_at=$listing.fetched_at
    scope=$selection.scope
    complete_for_selection=($entries.Count -eq $items.Count)
    product_count=$entries.Count
    note='All fields returned by the public detail API are preserved in raw_product. No images downloaded. Stock and prices are snapshots. Negative stock codes are preserved without an undocumented interpretation. Specifications remain source prose; they are not yet verified against manufacturer documentation.'
    products=$entries
}
$result | ConvertTo-Json -Depth 45 | Set-Content -LiteralPath "$exportRoot/adafruit-raspberry-pi-full.json" -Encoding utf8
Write-Output ("Export complete: {0} products" -f $entries.Count)
