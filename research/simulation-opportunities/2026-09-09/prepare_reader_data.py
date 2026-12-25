"""Create the report reader's snapshot from the saved opportunity research."""
import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent
ranking = json.loads((ROOT / 'ranked-ideas.json').read_text(encoding='utf-8'))
sources = {s['key']: s for s in ranking['sources']}
descriptions = {}
for name in ('idea-descriptions-1.json', 'idea-descriptions-2.json', 'idea-descriptions-3.json'):
    path = ROOT / name
    if path.exists():
        part = json.loads(path.read_text(encoding='utf-8-sig'))
        assert not set(part) & set(descriptions)
        descriptions.update(part)
rows = []
queries = {}
for idea in ranking['ideas']:
    refs = [sources[key] for key in idea['source_keys']]
    row = dict(id=idea['id'], rank=idea['balanced_rank'], title=idea['title'],
               domain=idea['domain'], business=bool('dedicated_b2b_rank' in idea),
               businessRank=idea.get('dedicated_b2b_rank'), score=idea['balanced_score'],
               businessScore=idea['business_score'], gate=idea['gate'],
               description=descriptions.get(idea['id'], idea['goal'] + ' ' + idea['visual']),
               sources=[dict(title=s['title'], publisher=s['publisher'], url=s['url'], note=s['claim_supported']) for s in refs])
    rows.append(row)
    queries['idea-' + idea['id']] = dict(rows=[row], source=dict(
        label='Saved research for ' + idea['title'], files=[idea['domain'] + '.json'],
        links=[dict(label=s['title'], url=s['url']) for s in refs],
        caveats=[idea['gate_reason'], idea['uncertainty']],
        evidenceFlow=[dict(title=s['title'], detail=s['claim_supported'] + ' ' + s['access_notes']) for s in refs]))
queries['ideas'] = dict(rows=rows, source=dict(label='BuildMate opportunity research inventory',
    files=['ranked-ideas.json', 'idea-descriptions-1.json', 'idea-descriptions-2.json', 'idea-descriptions-3.json'],
    evidenceFlow=[dict(title='Research snapshot',detail='180 proposals from 18 domain studies, researched September 9, 2026; 70 belong to seven dedicated B2B domains. Descriptions shortened for reading on September 10. Numerical rankings and source associations retained.')],
    metricDefinitions=[dict(label='Idea count',definition='Distinct proposal IDs; the 70 dedicated B2B ideas are included in the 180 total, not additional.')]))
old = json.loads((ROOT/'artifact.json').read_text(encoding='utf-8'))
chapters=[]
for block in old['manifest']['blocks']:
    if block['type']=='markdown':
        body=block['body']
        if body.startswith('## Sources and domain research') or body.startswith('## Full ranking') or body.startswith('# Where BuildMate'):
            continue
        chapters.append(dict(id=block['id'],body=body))
snapshot=dict(surface='report',title='BuildMate: 180 ideas to explore',
    generatedAt=datetime.now(timezone.utc).isoformat(timespec='seconds'),status='ready',
    buildStatus='complete' if len(descriptions)==180 else 'updating',filters=[],queries=queries,
    report=dict(asOf='2026-09-09',chapters=chapters),shortlists=json.loads((ROOT/'shortlists.json').read_text(encoding='utf-8')),
    legacyDatasets=old['snapshot']['datasets'])
target=ROOT/'reader'/'src'/'data.json'
if target.exists():
    existing=json.loads(target.read_text(encoding='utf-8'))
    for key in ('id','theme','legacyPresentationTitle'):
        if key in existing: snapshot[key]=existing[key]
else:
    target=ROOT/'reader-snapshot.json'
target.write_text(json.dumps(snapshot,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(dict(path=str(target),ideas=len(rows),b2b=sum(r['business'] for r in rows),descriptions=len(descriptions),singleSource=sum(len(r['sources'])==1 for r in rows))))
