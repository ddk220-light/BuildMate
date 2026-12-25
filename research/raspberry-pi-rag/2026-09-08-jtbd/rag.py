"""Local source-only RAG: prepare/build/demo/query. No reference answers indexed."""
import sys,re,json,hashlib
from pathlib import Path
from collections import defaultdict
from datetime import datetime,timezone
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent/'2026-09-08'))
import build_retrieval as engine
engine.ROOT=ROOT
engine.COLLECTION='pi_pico_buying_jobs_20260909'
read,write=engine.read,engine.write
SCOPES={'J-S03':r'Introduction|Power supply|Frequency management and thermal control|GPIO|USB ports',
        'J-S06':r'Features|Getting started|Keyboard computer kits'}
def prepare():
    registry=read(ROOT/'sources.json')
    chunks,parents,inventory=[],{},[]
    for s in registry['sources']:
        meta=read(ROOT/s['snapshot_metadata']);text=(ROOT/s['snapshot_text']).read_text(encoding='utf-8')
        assert hashlib.sha256(text.encode()).hexdigest()==meta['text_sha256']
        sections=read(ROOT/s['snapshot_sections'])
        selected=[x for x in sections if not SCOPES.get(s['id']) or re.search(SCOPES[s['id']],x['heading'],re.I)]
        groups=defaultdict(list)
        for x in selected:
            # Mutable retail prices and purchasing calls-to-action stay in the catalog.
            body='\n'.join(line for line in x['text'].splitlines() if not re.search(r'\$[0-9]|\bBuy now\b',line,re.I))
            if body.strip():groups[(x['heading'],x.get('anchor',''))].append(body)
        start=len(chunks)
        for n,((heading,anchor),texts) in enumerate(groups.items(),1):
            pid=f'source/{s["id"]}/{n:03}'
            url=s['url'].split('#')[0]+('#'+anchor if anchor else '')
            parents[pid]=dict(source_id=s['id'],title=s['title'],heading=heading,url=url,captured_at=meta['captured_at'],text='\n\n'.join(texts),coverage='factual_notes' if s['partial'] else 'page_text')
            for part,body in enumerate(engine.split_passages(texts),1):
                chunks.append(dict(id=f'{pid}/{part:02}',kind='source',parent_id=pid,source_id=s['id'],title=s['title'],heading=heading,url=url,captured_at=meta['captured_at'],coverage=parents[pid]['coverage'],text=body))
        inventory.append(dict(source_id=s['id'],captured_words=meta['words'],indexed_words=sum(len(x.split()) for texts in groups.values() for x in texts),chunks=len(chunks)-start,partial=s['partial'],heading_filter=SCOPES.get(s['id'])))
    write(ROOT/'chunks.json',{'includes':'Only source passages or explicitly marked source factual notes. No conversations, reference answers, research-card interpretations, persona/jobs or catalog price/stock.','chunks':chunks})
    write(ROOT/'parent-sections.json',parents)
    write(ROOT/'source-index-inventory.json',inventory)
    stats=dict(sources=len(inventory),full_page_captures=sum(not s['partial'] for s in registry['sources']),partial_notes=sum(s['partial'] for s in registry['sources']),captured_words=sum(s['captured_words'] for s in inventory),indexed_words=sum(s['indexed_words'] for s in inventory),chunks=len(chunks),parent_sections=len(parents))
    write(ROOT/'corpus-stats.json',stats)
    # A readable category index links evidence rather than duplicating reference answers.
    corpus=read(ROOT/'corpus.json')
    knowledge=ROOT/'knowledge';knowledge.mkdir(exist_ok=True)
    for category in corpus['categories']:
        cards=[c for c in corpus['cards'] if c['category']==category['id']]
        ids=set(ref['source_id'] for c in cards for ref in c['sources'])
        lines=['# '+category['title'],'','Source-backed research notes. Selection guidance is an authored inference, not a publisher quote.','']
        for c in cards:lines+=['## '+c['title'],'',c['facts'],'','Guidance: '+c['guidance'],'','Limits: '+c['limitations'],'']
        lines+=['## Source passages','']
        for pid,p in parents.items():
            if p['source_id'] in ids:lines+=['- ['+p['heading']+']('+p['url']+') — '+pid+'; '+p['coverage']]
        (knowledge/(category['id']+'.md')).write_text('\n'.join(lines)+'\n',encoding='utf-8')
    return stats
engine.prepare=prepare
def query(text):
    collection=engine.client().get_collection(engine.COLLECTION,embedding_function=None)
    assert collection.metadata['chunks_sha256']==engine.digest('chunks.json')
    found=collection.query(query_embeddings=engine.embed([text],'query'),n_results=6,include=['documents','metadatas','distances'])
    return [dict(id=i,**m,distance=round(d,4),text=t) for i,m,d,t in zip(found['ids'][0],found['metadatas'][0],found['distances'][0],found['documents'][0])]
def demo():
    conversations=read(ROOT/'conversations.json')['conversations']
    results=[]
    for c in conversations:
        # Runtime query uses only what a buyer said. No answer text, SKU targets or evidence labels.
        usertext=c['messages'][0]['content']+'\n'+c['messages'][2]['content']
        matches=query(usertext)
        results.append(dict(id=c['id'],group_id=c['conversation_group_id'],query=usertext,matches=matches))
    write(ROOT/'retrieval-demo.json',{'purpose':'18 development probes, not held-out evaluation or answer-quality scoring. Raw dense retrieval from user messages only.','generated_at':datetime.now(timezone.utc).isoformat(),'results':results})
    lines=['# Source-only retrieval demonstration','','Actual local Nomic/Chroma results for each answered and skipped branch. No answer model or training was run. Similarity is not proof that an answer is supported.','']
    for r in results:
        lines+=['## '+r['id'],'',r['query'],'']
        for hit in r['matches']:lines+=['### '+hit['id']+' · '+hit['coverage'],'','['+hit['heading']+']('+hit['url']+') · cosine distance '+str(hit['distance']),'',hit['text'],'']
    (ROOT/'RETRIEVAL-DEMO.md').write_text('\n'.join(lines),encoding='utf-8')
    print(json.dumps([{'id':r['id'],'sources':list(dict.fromkeys(h['source_id'] for h in r['matches']))} for r in results]))
if __name__=='__main__':
    command=sys.argv[1]
    if command=='build':engine.build()
    elif command=='prepare':print(json.dumps(prepare()))
    elif command=='demo':demo()
    elif command=='query':print(json.dumps(query(sys.argv[2]),indent=2))

