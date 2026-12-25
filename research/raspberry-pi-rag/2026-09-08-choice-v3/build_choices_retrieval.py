"""Reuse the v2 source retrieval spike, with v3 cards and an independent index."""
import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PREVIOUS = ROOT.parent / '2026-09-08'
sys.path.insert(0, str(PREVIOUS))
import build_retrieval as retrieval

retrieval.ROOT = ROOT
retrieval.COLLECTION = 'pi_pico_choice_evidence_v3'
original_prepare = retrieval.prepare


def prepare():
    stats = original_prepare()
    chunks = retrieval.read(ROOT / 'chunks.json')
    chunks['revision'] = 'choice-v3'
    retrieval.write(ROOT / 'chunks.json', chunks)
    return stats


retrieval.prepare = prepare


def demo():
    probes = [
        ('led-paths', 'I want to learn electronics by blinking an LED. Compare Pico embedded firmware with compact Linux Pi and a more expandable Linux Pi, and realistic future projects.'),
        ('pihole-memory', 'I want a Raspberry Pi for Pi-hole only. Compare memory and runtime requirements and reasons to choose a board without pretending extra RAM improves DNS filtering.'),
        ('pico-network', 'I need a Pico project on a 5 GHz-only wireless network. Which choices are conditional and what must change?')
    ]
    results = [{'id': key, 'question': question, 'results': retrieval.query(question)} for key, question in probes]
    payload = {
        'purpose': 'Three development retrieval probes; no answer model or training.',
        'always_included_instruction': 'ADVISOR-CONTRACT.md (application policy, not retrieved facts)',
        'results': results
    }
    retrieval.write(ROOT / 'retrieval-demo.json', payload)
    lines = ['# Choice evidence retrieval smoke demonstration', '',
             'These are real local Nomic/Chroma retrieval results. They are not generated advisor answers or a held-out score. The application must include ADVISOR-CONTRACT.md separately on every request.', '']
    for result in results:
        lines += [f"## {result['id']}", '', result['question'], '']
        for kind, hits in result['results'].items():
            lines += [f'### {kind}', '']
            for hit in hits:
                lines += [f"**{hit['id']} — {hit['title']}** · distance {hit['distance']}", '', hit['text'], '']
                if hit.get('url'):
                    lines += [f"[Source section]({hit['url']})", '']
    (ROOT / 'RETRIEVAL-DEMO.md').write_text('\n'.join(lines), encoding='utf-8')
    print(json.dumps([{'id': r['id'], 'cards': [h['card_id'] for h in r['results']['card']], 'sources': [h['source_id'] for h in r['results']['source']]} for r in results], indent=2))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('command', choices=['prepare', 'build', 'demo', 'query'])
    parser.add_argument('question', nargs='?')
    args = parser.parse_args()
    if args.command == 'build':
        cache = ROOT / 'embedding-cache.json'
        if not cache.exists():
            cache.write_bytes((PREVIOUS / cache.name).read_bytes())
        retrieval.build()
    elif args.command == 'prepare':
        prepare()
    elif args.command == 'demo':
        demo()
    else:
        print(json.dumps(retrieval.query(args.question), ensure_ascii=False, indent=2))
