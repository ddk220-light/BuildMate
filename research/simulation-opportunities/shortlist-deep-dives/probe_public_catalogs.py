"""Small read-only catalog-access probes; no inference requests or credentials."""
import json
from datetime import datetime, timezone
from pathlib import Path
from urllib.request import Request, urlopen

root = Path(__file__).resolve().parent
checks = []
for name, url, row_key, fields in [
    ('openrouter', 'https://openrouter.ai/api/v1/models?offset=0&limit=5', 'data',
     ['id', 'name', 'context_length', 'architecture', 'pricing', 'supported_parameters', 'expiration_date']),
    ('azure-retail', 'https://prices.azure.com/api/retail/prices?$filter=serviceName%20eq%20%27Virtual%20Machines%27', 'Items',
     ['currencyCode', 'retailPrice', 'unitPrice', 'armRegionName', 'effectiveStartDate', 'meterName', 'skuId', 'productName', 'skuName', 'unitOfMeasure', 'type', 'armSkuName']),
]:
    try:
        with urlopen(Request(url, headers={'User-Agent': 'BuildMate-Research/1.0'}), timeout=30) as response:
            data = json.load(response)
            rows = data[row_key]
            checks.append(dict(name=name, url=url, accessed=datetime.now(timezone.utc).isoformat(),
                status=response.status, rows_received=len(rows),
                total_count=data.get('total_count'),
                next_page=data.get('NextPageLink') or data.get('links', {}).get('next'),
                sample_rows=[{k: row[k] for k in fields if k in row} for row in rows[:5]],
                scope='One unauthenticated GET; selected factual fields from five rows retained. No inference, full pagination, performance, license or completeness test.'))
    except Exception as error:
        checks.append(dict(name=name, url=url, status='failed', error=str(error)))
(root/'catalog-access-probes.json').write_text(json.dumps(checks, indent=2), encoding='utf-8')
print(json.dumps([{k:v for k,v in x.items() if k!='sample_rows'} for x in checks], indent=2))
