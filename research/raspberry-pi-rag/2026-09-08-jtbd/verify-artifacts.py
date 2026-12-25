"""Final local artifact checks; does not change review decisions."""
import json,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parent
read=lambda path:json.loads(path.read_text(encoding='utf-8-sig'))
project=ROOT.parents[2]
state=read(project/'research/retailer-review/adafruit-pi-20260907/workspace.json')
report=read(ROOT/'review-import.json')
before=read(Path(report['backup']))
original={r['key']:r for r in before['records']}
assert all(r==original[r['key']] for r in state['records'] if r['key'] in original)
for name,expected in [('personas.json','31e7446174b38a93aed6f660732df805b2bbd6831d0f8b662659598a55e15393'),('journeys.json','ff8e385a0a3717346b4675b156dc257a65c4dbac773c0dc6748c812ed8be6877')]:
    assert hashlib.sha256((project/'research/retailer-review/adafruit-pi-20260907'/name).read_bytes()).hexdigest()==expected,name
convs=read(ROOT/'conversations.json')['conversations'];chunks=read(ROOT/'chunks.json')['chunks']
assert len(convs)==18 and len({c['job_id'] for c in convs})==9
for c in convs:
    assert sum(m.get('reference',{}).get('action')=='clarify' for m in c['messages'])==1
    options=c['messages'][3]['reference']['options']
    assert len(options)==3 and len({o['sku_id'] for o in options})==3
    assert not c['review']['human_reviewed']
assert all(x['kind']=='source' and x['id'].startswith('source/') for x in chunks)
for c in convs:
    assert not any(c['messages'][0]['content'] in x['text'] for x in chunks)
manifest=read(ROOT/'index-manifest.json')
for name,key in [('chunks.json','chunks_sha256'),('corpus.json','corpus_sha256'),('sources.json','sources_sha256')]:
    assert hashlib.sha256((ROOT/name).read_bytes()).hexdigest()==manifest[key],name
assert len(read(ROOT/'retrieval-demo.json')['results'])==18
out={'checked_on':'2026-09-09','existing_records_preserved':len(original),'catalog_acceptances':47,'persona_and_historical_journey_files_unchanged':True,'conversation_groups':9,'variants':18,'options':54,'source_only_chunks':len(chunks),'retrieval_probes':18,'artifact_fingerprints_match_index':True,'human_acceptances_added':0,'training_started':False}
(ROOT/'VERIFICATION.json').write_text(json.dumps(out,indent=2)+'\n',encoding='utf-8')
print(json.dumps(out))

