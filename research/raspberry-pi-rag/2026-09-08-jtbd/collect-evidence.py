"""Capture the planned source root using the existing HTML extraction pipeline."""
import sys, json, hashlib
from pathlib import Path
from datetime import datetime, timezone
from concurrent.futures import ThreadPoolExecutor
ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent / '2026-09-08'))
import capture_sources as capture
capture.ROOT = ROOT
read, write = capture.read, capture.write

def collect(source):
    if source['capture_mode'] == 'full':
        key, meta = capture.capture(source)
    else:
        key = hashlib.sha256(source['url'].encode()).hexdigest()[:16]
        folder = ROOT / 'capture-cache' / key
        folder.mkdir(parents=True, exist_ok=True)
        text = source['factual_notes']
        sections = [{'heading':source['title']+' / Focused factual notes', 'anchor':'', 'text':text}]
        meta = dict(source_url=source['url'], requested_url=source['url'], captured_at=source['checked_on'],
                    partial=True, extraction='Agent-authored factual paraphrase from the saved browser research; not original page text or a full capture.',
                    license_note=source['license_note'], words=len(text.split()), text_characters=len(text),
                    text_sha256=hashlib.sha256(text.encode()).hexdigest(), cache_key=key)
        (folder/'body.txt').write_text(text,encoding='utf-8')
        write(folder/'sections.json',sections)
        write(folder/'metadata.json',meta)
    result = {**source, 'snapshot_text':f'capture-cache/{key}/body.txt',
              'snapshot_metadata':f'capture-cache/{key}/metadata.json', 'snapshot_sections':f'capture-cache/{key}/sections.json',
              'capture_status':'captured' if meta['text_characters'] else 'pending', 'capture_note':meta['extraction'],
              'captured_at':meta['captured_at'],'words':meta['words'], 'partial':meta['partial']}
    print(json.dumps({'id':source['id'],'words':meta['words'],'partial':meta['partial'],'error':meta.get('fetch_error')}),flush=True)
    return result

if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=3) as pool:
        sources=list(pool.map(collect,read(ROOT/'source-plan.json')['sources']))
    write(ROOT/'sources.json',{'revision':'jtbd-source-root-v1','sources':sources})
    print(json.dumps({'sources':len(sources),'words':sum(s['words'] for s in sources)}))

