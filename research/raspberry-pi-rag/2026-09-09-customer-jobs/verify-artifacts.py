"""Proportionate content smoke check for this requested revision."""
import json
from collections import Counter
from pathlib import Path
ROOT=Path(__file__).resolve().parent
read=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
jobs=read(ROOT/'jobs.seed.json'); batch=read(ROOT/'conversations.json'); qs=batch['groups']; cs=batch['conversations']
corpus=read(ROOT/'corpus.json'); sources=read(ROOT/'sources.json'); catalog=read(ROOT/'catalog-context.json')
w=read(ROOT.parents[2]/'research/retailer-review/adafruit-pi-20260907/workspace.json')
assert len(qs)==9 and len(cs)==14
assert Counter(j['personaId'] for j in jobs['jobs'])=={'hobbyist':3,'student':3,'experienced-builder':3}
assert Counter(q['persona_id'] for q in qs if q['explicit_board_comparison'])=={'hobbyist':1,'student':1,'experienced-builder':1}
assert sum(not q['clarification']['needed'] for q in qs)==4
assert all(not j['data']['buildmateRole'] and not j['data']['switchRequirement'] for j in jobs['jobs'])
products={p['sku_id']:p for p in catalog['products']}; records={r['key']:r for r in w['records']}; total=0
categories={c['id'] for c in corpus['categories']}
assert all(c['category'] in categories for c in corpus['cards'])
for q in qs:
 group=[c for c in cs if c['conversation_group_id']==q['id']]
 assert {c['branch'] for c in group}==({'answered','skipped'} if q['clarification']['needed'] else {'direct'})
 assert all(c['messages'][0]['content']==q['opener'] for c in group)
 for c in group:
  assert c['job_id'] in [j['id'] for j in jobs['jobs'] if j['personaId']==c['persona_id']]
  assert len(c['messages'])==(6 if q['clarification']['needed'] else 4)
  assert sum(m.get('reference',{}).get('action')=='clarify' for m in c['messages'])==int(q['clarification']['needed'])
  offer=next(m['reference'] for m in c['messages'] if m.get('reference',{}).get('action')=='offer_options')
  assert len(offer['options'])==3 and len({o['sku_id'] for o in offer['options']})==3
  for o in offer['options']:
   p=products[o['sku_id']];total+=1
   assert (o['product_name'],o['price_usd'],o['availability'])==(p['name'],p['sale_price_usd'] or p['price_usd'],p['availability'])
   if o['availability']!='in_stock':assert o['fit_status']=='conditional' and o['condition']
   assert all('research/'+i in records for i in o['evidence_card_ids'])
  r=records['conversations/'+c['id']]
  assert r['data']==c and r['status']=='pending' and not r['acceptance']
  assert not [i for i in r['issues'] if 'needs review (' not in i]
assert total==42
assert sum(r['kind']=='catalog' and r['status']=='accepted' for r in w['records'])==47
for s in sources['sources']:assert (ROOT/s['snapshot_text']).read_text(encoding='utf-8').strip()
report={'result':'pass','jobs':9,'openers':9,'dialogues':14,'options':total,'explicit_comparison_openers':3,'direct_openers':4,'accepted_catalog_preserved':47,'training_started':False}
(ROOT/'VERIFICATION.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')
print(json.dumps(report))
