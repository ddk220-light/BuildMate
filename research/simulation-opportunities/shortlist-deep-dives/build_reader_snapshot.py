"""Assemble reviewed six-area research into the local report snapshot."""
from pathlib import Path
import json
import re
from datetime import datetime, timezone

ROOT = Path(__file__).resolve().parent
AREAS = ["ai-inference", "connected-finance", "advertising", "laptops", "phones", "smart-home"]
TITLES = ["AI inference & agents", "Connected finance", "Advertising", "Laptops", "Phones", "Smart home & cameras"]

def sections(markdown, prefix):
    # Normalize existing authored headings; preserve prose and references.
    markdown = re.sub(r'^\*\*([^*\n]+)\*\*\s*$', r'## \1', markdown, flags=re.M)
    markdown = re.sub(r'^# [^\n]+\n', '', markdown, count=1).strip()
    chunks = re.split(r'(?=^## )', markdown, flags=re.M)
    out = []
    for i, body in enumerate(chunks):
        if not body.strip():
            continue
        name = body.splitlines()[0].removeprefix('## ') if body.startswith('## ') else 'Overview'
        if name.lower() == 'source inventory':
            continue
        slug = re.sub(r'[^a-z0-9]+', '-', name.lower()).strip('-')
        out.append({'id': f'{prefix}-{slug}', 'title': name, 'body': body.strip()})
    return out

def make():
    target = ROOT / 'reader' / 'src' / 'data.json'
    existing = json.loads(target.read_text(encoding='utf-8')) if target.exists() else {}
    snapshot = {'surface': 'report', 'title': 'Six directions for BuildMate',
        'generatedAt': datetime.now(timezone.utc).isoformat(), 'status': 'ready',
        'buildStatus': 'updating' if existing else 'creating', 'filters': [], 'report': {'asOf': '2026-09-10'},
        'queries': {}, 'areas': [], 'overview': sections((ROOT/'overview.md').read_text(encoding='utf-8'), 'overview')}
    if existing.get('id'):
        snapshot['id'] = existing['id']
    for aid, title in zip(AREAS, TITLES):
        path = ROOT / f'{aid}.json'
        if not path.exists():
            snapshot['areas'].append({'id':aid,'title':title,'pending':True})
            continue
        study = json.loads(path.read_text(encoding='utf-8'))
        snapshot['areas'].append({'id':aid, 'title':title, 'study':study,
            'sections':sections((ROOT/f'{aid}.md').read_text(encoding='utf-8'), aid)})
        snapshot['queries'][aid] = {'rows':study['sources'], 'source':{
            'label': title+' — reviewed sources', 'files':[f'{aid}.md',f'{aid}.json'],
            'evidenceFlow':[{'title':'Primary-source research', 'detail':'Read the cited official pages on September 10, 2026; exact claims and access outcomes are recorded per source. Source listing does not imply credentials or an executed integration.'}],
            'metricDefinitions':[{'label':'Readiness', 'definition':'Analyst judgment of a narrowly scoped prototype, based on catalog access, deterministic calculations and evidence availability; not measured demand or vendor quality.'}]
        }}
    overview_rows = [{'id':a['id'],'title':a['title'],**a['study']['readiness']} for a in snapshot['areas'] if not a.get('pending')]
    snapshot['queries']['comparison']={'rows':overview_rows, 'source':{
        'label':'Cross-area research synthesis', 'files':['brief.md','overview.md']+[f'{a}.json' for a in AREAS],
        'evidenceFlow':[{'title':'Synthesis', 'detail':'Compare the six user-selected areas by a first prototype with accessible inputs. Authored recommendations distinguish calculation readiness from unknown business demand and empirical outcomes.'}]}}
    # RichNarrative supports prose; the shared DataTable renders reviewed tables.
    for owner, chapters in [('comparison',snapshot['overview'])]+[(a['id'],a['sections']) for a in snapshot['areas'] if not a.get('pending')]:
        for chapter in chapters:
            blocks=[]
            text=[]
            table=[]
            def flush_text():
                if text:
                    blocks.append({'kind':'prose','body':'\n'.join(text).strip()})
                    text.clear()
            def flush_table():
                if table:
                    headers=[v.strip() for v in table[0].strip().strip('|').split('|')]
                    columns=[{'field':f'c{i}','label':h} for i,h in enumerate(headers)]
                    rows=[{f'c{i}':v.strip() for i,v in enumerate(line.strip().strip('|').split('|'))} for line in table[2:]]
                    tid=chapter['id']+'-table-'+str(sum(b['kind']=='table' for b in blocks)+1)
                    snapshot['queries'][tid]={'rows':rows, 'source':{**snapshot['queries'][owner]['source'], 'label':chapter['title']+' — comparison table'}, 'methods':[{'language':'text','code':'Parse the authored Markdown table from the listed research files; retain cell values and source links without changing their claims.'}]}
                    blocks.append({'kind':'table','queryId':tid,'columns':columns,'rows':rows})
                    table.clear()
            for line in chapter['body'].splitlines():
                if line.strip().startswith('|'):
                    flush_text()
                    table.append(line)
                else:
                    flush_table()
                    text.append(line)
            flush_table()
            flush_text()
            chapter['blocks']=blocks
    out=ROOT/'reader-snapshot.json'
    out.write_text(json.dumps(snapshot,ensure_ascii=False,indent=2),encoding='utf-8')
    if target.exists():
        target.write_text(out.read_text(encoding='utf-8'),encoding='utf-8')
    if len(overview_rows)==6:
        register=[{'area_id':a['id'],**source} for a in snapshot['areas'] for source in a['study']['sources']]
        (ROOT/'source-register.json').write_text(json.dumps({'as_of':'2026-09-10','records':register},ensure_ascii=False,indent=2),encoding='utf-8')
        full=(ROOT/'overview.md').read_text(encoding='utf-8')+'\n\n---\n\n'+'\n\n---\n\n'.join((ROOT/f'{aid}.md').read_text(encoding='utf-8') for aid in AREAS)
        (ROOT/'report.md').write_text(full,encoding='utf-8')
    print(f"Saved {len(overview_rows)}/6 completed area studies")

if __name__ == '__main__':
    make()
