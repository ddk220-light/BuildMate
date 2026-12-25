"""Project evidence retrieval: source sections plus curated cards, no reference answers.

Commands: prepare, build, demo, query "question". Embeddings use existing local Ollama.
"""
import argparse
import hashlib
import json
import re
import time
from collections import Counter
from datetime import datetime, timezone
from urllib.request import Request, urlopen
from capture_sources import ROOT, read, write

MODEL = 'nomic-embed-text:latest'
COLLECTION = 'pi_pico_project_evidence_20260908'

# Explicit topic boundaries for long manuals. Full clean captures remain available.
SCOPES = {
    'computers/configuration.html': r'External storage',
    'computers/remote-access.html': r'Samba|SMB|Find the IP address|Access a remote terminal with SSH',
    'computers/raspberry-pi.html': r'Introduction|Power supply|Frequency management and thermal control|GPIO',
    'computers/compute-module.html': r'Memory, storage|Compute Modules / Models$|Compute Modules / Compute Module 4$|IO Boards / (IO Boards and compatibility|Compute Module 4 IO Board)|Flash an image|Specifications / Compute Module 4',
    'computers/keyboard-computers.html': r'Features|Keyboard computer kits|Getting started',
    'computers/camera_software.html': r'^Camera software$|rpicam-apps(?: / (?:libcamera$|rpicam-hello|rpicam-jpeg|rpicam-still|rpicam-vid|Install libcamera)|$)|Use libcamera from Python',
    'accessories/camera.html': r'About the Camera Modules|Install a Raspberry Pi camera|Camera Module [23]|Hardware specifications|Camera connector pinout',
    '/integrations/zha/': r'Compatible hardware|Configuration requirements|Adding devices|interference|network range|^Introduction$',
    '/components/sprinkler/': r'^Sprinkler Controller$|Configuration variables|An Important Note|shutdown Action|start_single_valve Action|set_valve_run_duration Action|Pump and Distribution|Single Controller, Single Valve',
}


def digest(path):
    return hashlib.sha256((ROOT / path).read_bytes()).hexdigest()


def paragraphs(text):
    return [p.strip() for p in re.split(r'\n\s*\n', text) if p.strip()]


def split_passages(parts, limit=320):
    groups, current, size = [], [], 0
    for part in parts:
        words = part.split()
        if len(words) > limit:
            if current:
                groups.append('\n\n'.join(current)); current, size = [], 0
            for start in range(0, len(words), limit - 40):
                groups.append(' '.join(words[start:start + limit]))
            continue
        if current and size + len(words) > limit:
            groups.append('\n\n'.join(current)); current, size = [], 0
        current.append(part); size += len(words)
    if current:
        groups.append('\n\n'.join(current))
    return groups


def prepare():
    corpus, registry = read(ROOT / 'corpus.json'), read(ROOT / 'sources.json')
    sources = {s['id']: s for s in registry['sources']}
    cards = {c['id']: c for c in corpus['cards']}
    chunks, parents, inventory = [], {}, []
    for source in sources.values():
        sections = read(ROOT / source['snapshot_sections'])
        metadata = read(ROOT / source['snapshot_metadata'])
        assert metadata['text_characters'] > 0, source['id']
        assert hashlib.sha256((ROOT / source['snapshot_text']).read_text(encoding='utf-8').encode()).hexdigest() == metadata['text_sha256'], source['id']
        pattern = next((pattern for suffix, pattern in SCOPES.items() if suffix in source['url']), None)
        selected = [s for s in sections if (not pattern or re.search(pattern, s['heading'], re.I)) and not re.search(r'Uh oh!|File metadata and controls|FilesExpand file tree|^README.md', s['heading'])]
        if '/news/' in source['url']:
            selected = [s for s in selected if not re.search(r'\d+ comments|Share this post', s['heading'])]
        selected = [s for s in selected if not re.search(r'^Featured\b|^In Stock\b|^Out of Stock\b|^\[Buy Now\]|^Buy now$|^!\[|^\[Related Guides|^\$\d', s['text'], re.I)]
        selected = [{**s, 'text': '\n'.join(line for line in s['text'].splitlines() if not re.search(r'\$[0-9]|\bBuy now\b', line, re.I))} for s in selected]
        selected = [s for s in selected if s['text'].strip()]
        # FAQ top post was captured separately; omit old workaround endorsements.
        if 'discourse.pi-hole.net' in source['url']:
            selected = [s for s in selected if '2020-10-24' in s['heading'] or 'reason for this is because' in s['text']]
        assert selected, f'No sections selected for {source["id"]}'
        groups = {}
        for section in selected:
            groups.setdefault((section['heading'], section.get('anchor', '')), []).append(section['text'])
        start_count = len(chunks)
        for number, ((heading, anchor), texts) in enumerate(groups.items(), 1):
            parent_id = f'source/{source["id"]}/{number:03}'
            url = source['url'].split('#')[0] + ('#' + anchor if anchor else '')
            parents[parent_id] = {'source_id': source['id'], 'title': source['title'], 'heading': heading, 'url': url, 'captured_at': metadata['captured_at'], 'text': '\n\n'.join(texts)}
            for part, text in enumerate(split_passages(texts), 1):
                chunks.append({'id': f'{parent_id}/{part:02}', 'kind': 'source', 'parent_id': parent_id, 'source_id': source['id'], 'title': source['title'], 'heading': heading, 'url': url, 'captured_at': metadata['captured_at'], 'text': text})
        inventory.append({'source_id': source['id'], 'url': source['url'], 'capture_words': metadata['words'], 'indexed_words': sum(len(s['text'].split()) for s in selected), 'chunks': len(chunks) - start_count, 'heading_filter': pattern, 'partial_capture': metadata['partial']})
    for c in cards.values():
        assert all(ref['source_id'] in sources for ref in c['sources']), c['id']
        parent_id = f'card/{c["id"]}'
        parts = [f'Source facts: {c["facts"]}', f'Advisor interpretation: {c["guidance"]}', f'Questions to clarify: {c.get("clarifying_question") or "None recorded."}', f'Limitations: {c.get("limitations") or "None recorded."}']
        parents[parent_id] = {'card_id': c['id'], 'title': c['title'], 'sources': c['sources'], 'text': '\n\n'.join(parts)}
        for i, text in enumerate(split_passages(parts), 1):
            chunks.append({'id': f'{parent_id}/{i:02}', 'kind': 'card', 'parent_id': parent_id, 'card_id': c['id'], 'category': c['category'], 'title': c['title'], 'heading': c['category'], 'source_ids': ','.join(ref['source_id'] for ref in c['sources']), 'url': '', 'text': text})
    write(ROOT / 'chunks.json', {'revision': 'project-research-v2', 'includes': 'Curated source sections and research cards only. Conversations, reference answers, evaluation labels and retailer prices/stock are excluded.', 'chunks': chunks})
    write(ROOT / 'parent-sections.json', parents)
    write(ROOT / 'source-index-inventory.json', inventory)
    knowledge = ROOT / 'knowledge'; knowledge.mkdir(exist_ok=True)
    for category in corpus['categories']:
        lines = [f'# {category["title"]}', '', 'Expanded source research, checked September 8, 2026. Agent-authored; human review pending.', '']
        for c in cards.values():
            if c['category'] != category['id']:
                continue
            lines.extend([f'## {c["id"]} — {c["title"]}', '', '**Source facts**', '', c['facts'], '', '**Advisor interpretation**', '', c['guidance'], '', '**Useful questions**', '', c.get('clarifying_question') or '', '', '**Limitations**', '', c.get('limitations') or '', '', '**Sources**', ''])
            lines.extend(f'- [{sources[ref["source_id"]]["title"]}]({sources[ref["source_id"]]["url"]}) — {ref["section"]}' for ref in c['sources'])
            lines.append('')
        (knowledge / f'{category["id"]}.md').write_text('\n'.join(lines), encoding='utf-8')
    result = {'cards': len(cards), 'sources': len(sources), 'chunks': dict(Counter(c['kind'] for c in chunks)), 'capture_words': sum(s['capture_words'] for s in inventory), 'indexed_source_words': sum(s['indexed_words'] for s in inventory)}
    print(json.dumps(result, indent=2)); return result


def api(path, payload=None):
    req = Request('http://127.0.0.1:11434' + path, data=json.dumps(payload).encode() if payload else None, headers={'Content-Type': 'application/json'})
    with urlopen(req, timeout=120) as response:
        return json.load(response)


def embed(texts, kind):
    return api('/api/embed', {'model': MODEL, 'input': [f'search_{kind}: {text}' for text in texts], 'truncate': False, 'keep_alive': '5m'})['embeddings']


def client():
    import chromadb
    from chromadb.config import Settings
    return chromadb.PersistentClient(path=str(ROOT / 'chroma'), settings=Settings(anonymized_telemetry=False))


def build():
    stats = prepare()
    chunks = read(ROOT / 'chunks.json')['chunks']
    model = next(m for m in api('/api/tags')['models'] if m['name'] == MODEL)
    vectors, started = [], time.perf_counter()
    cache_path = ROOT / 'embedding-cache.json'
    cache = read(cache_path) if cache_path.exists() else {}
    for offset in range(0, len(chunks), 12):
        batch = chunks[offset:offset + 12]
        texts = [f'{c["title"]}\n{c["heading"]}\n{c["text"]}' for c in batch]
        keys = [hashlib.sha256((model['digest'] + text).encode()).hexdigest() for text in texts]
        missing = [(key, text) for key, text in zip(keys, texts) if key not in cache]
        if missing:
            for (key, _), vector in zip(missing, embed([text for _, text in missing], 'document')):
                cache[key] = vector
        vectors.extend(cache[key] for key in keys)
        if offset % 120 == 0:
            print(f'Embedded {len(vectors)}/{len(chunks)}', flush=True)
    write(cache_path, cache)
    db = client()
    if COLLECTION in [c.name for c in db.list_collections()]:
        db.delete_collection(COLLECTION)
    collection = db.create_collection(COLLECTION, embedding_function=None, configuration={'hnsw': {'space': 'cosine'}}, metadata={'model': MODEL, 'model_digest': model['digest'], 'chunks_sha256': digest('chunks.json')})
    collection.add(ids=[c['id'] for c in chunks], embeddings=vectors, documents=[c['text'] for c in chunks], metadatas=[{k: v for k, v in c.items() if k not in ['id', 'text']} for c in chunks])
    assert collection.count() == len(chunks)
    write(ROOT / 'index-manifest.json', {**stats, 'collection': COLLECTION, 'built_at': datetime.now(timezone.utc).isoformat(), 'model': MODEL, 'model_digest': model['digest'], 'dimensions': len(vectors[0]), 'chunks_sha256': digest('chunks.json'), 'corpus_sha256': digest('corpus.json'), 'sources_sha256': digest('sources.json'), 'chroma_version': __import__('chromadb').__version__, 'seconds': round(time.perf_counter() - started, 2), 'training_started': False})


def query(question, top_k=6):
    collection = client().get_collection(COLLECTION, embedding_function=None)
    assert collection.metadata['chunks_sha256'] == digest('chunks.json'), 'Rebuild after changing evidence.'
    vector = embed([question], 'query')[0]
    results = {}
    for kind in ['card', 'source']:
        found = collection.query(query_embeddings=[vector], n_results=top_k, where={'kind': kind}, include=['documents', 'metadatas', 'distances'])
        results[kind] = [{'id': key, **meta, 'distance': round(distance, 4), 'text': text} for key, meta, distance, text in zip(found['ids'][0], found['metadatas'][0], found['distances'][0], found['documents'][0])]
    # Follow the two strongest distinct cards to their evidence, so one long
    # tutorial does not displace all the supporting power/storage/sensor sources.
    best_cards = list(dict.fromkeys(m['card_id'] for m in results['card']))[:2]
    cards = {c['id']: c for c in read(ROOT / 'corpus.json')['cards']}
    linked_ids = list(dict.fromkeys(ref['source_id'] for key in best_cards for ref in cards[key]['sources']))
    results['linked_source'] = []
    for sid in linked_ids:
        found = collection.query(query_embeddings=[vector], n_results=2, where={'$and': [{'kind': 'source'}, {'source_id': sid}]}, include=['documents', 'metadatas', 'distances'])
        results['linked_source'].extend({'id': key, **meta, 'distance': round(distance, 4), 'text': text} for key, meta, distance, text in zip(found['ids'][0], found['metadatas'][0], found['distances'][0], found['documents'][0]))
    return results


def demo():
    questions = [
        ('home-assistant', 'Home Assistant for 20 lights and sensors, Zigbee devices, a month of history and later add-ons. Which Raspberry Pi and memory, storage and radio hardware do I need?'),
        ('pi-hole', 'I only need Pi-hole for my household, not a desktop. Do I need 8GB RAM and will it block YouTube video ads? What must I configure on my router and clients?'),
        ('nas', 'I want a Raspberry Pi NAS for two people backing up photos with a USB disk. Does the tutorial mean 8GB is a minimum? How do I power the drive, keep its mount stable, and share it?'),
        ('irrigation', 'I want one-zone balcony irrigation: moisture sensing and a 12V pump, local timed operation and manual shutoff. Which Pico parts and driver checks are needed?'),
        ('first-led', 'I have a laptop and no soldering experience. I want to learn by blinking an LED and reading a button. Which Pico and basic parts should I buy?'),
        ('framebuffer', 'For a Pico display project, how much RAM does a 320 by 240 RGB565 framebuffer need? Is flash the same as SRAM and what else uses memory?'),
        ('camera', 'I want garden time lapse on a Pi Zero 2 W or Pi 4. Which camera cable and current Python library should I use if an old guide uses raspistill?'),
        ('compute-module', 'A compact project needs Compute Module 4 with eMMC. Is the module a ready-to-use Pi board, and what carrier and flashing steps are required?'),
    ]
    results = [{'id': key, 'question': question, 'results': query(question)} for key, question in questions]
    write(ROOT / 'retrieval-demo.json', {'purpose': 'Eight transparent development retrieval examples, not a held-out benchmark or model answer evaluation.', 'generated_at': datetime.now(timezone.utc).isoformat(), 'results': results})
    lines = ['# Expanded corpus retrieval demonstration', '', 'Real local Nomic/Chroma retrieval. Six source passages and six card passages per question, followed by up to two passages from each source linked to the two strongest distinct cards. No answer model or training was run. These are development probes, not a measured answer-quality score.', '']
    for result in results:
        lines.extend([f'## {result["id"]}', '', result['question'], ''])
        for kind, matches in result['results'].items():
            lines.extend([f'### Retrieved {kind} passages', ''])
            for m in matches:
                lines.extend([f'**{m["id"]} — {m["title"]}** (cosine distance {m["distance"]})', '', f'Section: {m["heading"]}', '', m['text'], ''])
                if m.get('url'):
                    lines.extend([f'[Open source section]({m["url"]})', ''])
    (ROOT / 'RETRIEVAL-DEMO.md').write_text('\n'.join(lines), encoding='utf-8')
    print(json.dumps([{'id': r['id'], 'cards': [m['card_id'] for m in r['results']['card']], 'sources': [m['source_id'] for m in r['results']['source']]} for r in results], indent=2))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('command', choices=['prepare', 'build', 'demo', 'query'])
    parser.add_argument('question', nargs='?')
    args = parser.parse_args()
    if args.command == 'query':
        print(json.dumps(query(args.question), ensure_ascii=False, indent=2))
    else:
        globals()[args.command]()
