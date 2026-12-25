$ErrorActionPreference = 'Stop'
$summaryRoot = $PSScriptRoot
$data = Get-Content -Raw -LiteralPath "$summaryRoot/adafruit-raspberry-pi-full.json" | ConvertFrom-Json
$rows = @()
foreach ($entry in $data.products) {
    $p = $entry.raw_product
    $class = 'sbc'
    if ($entry.product_group -eq 'pico') { $class = 'microcontroller' }
    elseif ($p.product_name -match 'Compute Module') { $class = 'compute_module' }
    elseif ($p.product_name -match 'Raspberry Pi (400|500)') { $class = 'keyboard_computer' }
    elseif ($entry.product_group -eq 'bundles') { $class = 'bundle_needs_variant_mapping' }
    $rows += [pscustomobject]@{
        retailer='Adafruit'
        sku_id=[string]$p.product_id
        name=$p.product_name
        manufacturer=$p.product_manufacturer
        retailer_part_number=$p.product_mpn
        device_class=$class
        offer_kind=$(if ($entry.product_group -eq 'bundles') { 'bundle' } else { 'board_or_computer' })
        variant_id=$null
        variant_mapping_status='pending_official_reference_review'
        price_usd=[decimal]$p.product_price
        sale_price_usd=$(if ($p.product_sale_price) { [decimal]$p.product_sale_price } else { $null })
        price_basis='public API snapshot, not checkout verification'
        stock_raw=[string]$p.product_stock
        availability=$entry.availability_interpretation
        reported_stock_quantity=$entry.reported_stock_quantity
        lifecycle_raw=$p.discontinue_status
        parent_product_id=$p.parent_pid
        product_url=$p.product_url
        image_url=$p.product_image
        description_text=$entry.description_text
        verified_specs=$null
        source_url=$entry.source_url
        fetched_at=$entry.fetched_at
        raw_record_path="raw-products/$($p.product_id).json"
    }
}
$rows = @($rows | Sort-Object device_class,name)
[pscustomobject]@{schema_version='0.1';status='offer_normalization_only_specs_not_yet_verified';products=$rows} | ConvertTo-Json -Depth 20 | Set-Content -LiteralPath "$summaryRoot/catalog-normalized.json" -Encoding utf8
$lines = @(
    '# Adafruit Raspberry Pi and Pico catalog snapshot',
    '',
    "Assembled: $($data.assembled_at). Each record has its own UTC fetch time.",
    '',
    "Products: $($rows.Count). Includes 25 Linux computer/Compute Module listings, 9 Pico boards and 13 Pi-containing bundles. Discontinued entries and standalone accessories were excluded from detail collection. Zero-stock and unresolved-stock listings are retained as catalog entries.",
    '',
    'Full source fields, HTML descriptions, listing records and exact timestamps are preserved in [adafruit-raspberry-pi-full.json](adafruit-raspberry-pi-full.json). This readable document is a convenience view, not an independently verified specification sheet.',
    '',
    'Prices are API snapshots in USD. Positive quantities and the text "in stock" are represented as in stock; zero is zero reported stock. Negative stock codes remain unresolved because the public documentation does not define their meaning. No checkout or image download was performed.',
    '',
    'The retailer description can include outdated claims. It is not yet the curated RAG corpus or a training dataset.',
    '',
    '| ID | Product | Kind | API price USD | Availability | Raw stock |',
    '|---|---|---|---:|---|---|'
)
foreach ($r in $rows) {
    $safeName = $r.name.Replace('|','/')
    $price = $r.price_usd.ToString('0.00', [System.Globalization.CultureInfo]::InvariantCulture)
    $lines += "| $($r.sku_id) | [$safeName]($($r.product_url)) | $($r.offer_kind) | $price | $($r.availability) | $($r.stock_raw) |"
}
foreach ($r in $rows) {
    $lines += @('', "## $($r.sku_id): $($r.name)", '', "Source: $($r.source_url)", '', "Fetched: $($r.fetched_at)", '', '### API description', '', $r.description_text, '', '### All public detail fields', '', '```json')
    $raw = $data.products | Where-Object { $_.raw_product.product_id -eq $r.sku_id } | Select-Object -First 1
    $fields = [ordered]@{}
    foreach ($prop in $raw.raw_product.PSObject.Properties) {
        if ($prop.Name -ne 'products_description') { $fields[$prop.Name] = $prop.Value }
    }
    $lines += ($fields | ConvertTo-Json -Depth 20)
    $lines += '```'
}
$lines | Set-Content -LiteralPath "$summaryRoot/CATALOG.md" -Encoding utf8
$verification = [pscustomobject]@{
    checked_at=[DateTime]::UtcNow.ToString('o')
    expected_count=47
    exported_count=$data.products.Count
    unique_id_count=@($data.products.raw_product.product_id | Sort-Object -Unique).Count
    raw_file_count=@(Get-ChildItem -LiteralPath "$summaryRoot/raw-products" -Filter '*.json').Count
    missing_description_ids=@($data.products | Where-Object { [string]::IsNullOrWhiteSpace($_.raw_product.products_description) } | ForEach-Object { $_.raw_product.product_id })
    availability_counts=@($rows | Group-Object availability | Select-Object Name,Count)
    raw_field_union=@($data.products | ForEach-Object { $_.raw_product.PSObject.Properties.Name } | Sort-Object -Unique)
}
if ($verification.exported_count -ne 47 -or $verification.unique_id_count -ne 47 -or $verification.raw_file_count -ne 47) { throw 'Export counts do not match the reviewed selection' }
$verification | ConvertTo-Json -Depth 10 | Set-Content -LiteralPath "$summaryRoot/verification.json" -Encoding utf8
$verification | ConvertTo-Json -Depth 10
