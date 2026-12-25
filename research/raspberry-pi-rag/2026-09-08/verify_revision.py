"""Narrow provenance and reference checks for the completed research revision."""
import hashlib
import json
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
from capture_sources import ROOT, OLD, read, write

PROJECT = ROOT.parents[2]


def main():
    corpus = read(ROOT / 'corpus.json')
    sources = {s['id']: s for s in read(ROOT / 'sources.json')['sources']}
    cards = {c['id']: c for c in corpus['cards']}
    conversations = read(ROOT / 'conversations.json')['conversations']
    catalog = {str(o['sku_id']): o for o in read(PROJECT / 'research/raspberry-pi-spike/2026-09-07/catalog-normalized.json')['products']}
    mapping = {str(o['sku_id']): o for o in read(OLD / 'offer-mappings.json')['offers']}
    chunks = read(ROOT / 'chunks.json')['chunks']
    indexed_sources = {c['source_id'] for c in chunks if c['kind'] == 'source'}
    assert set(sources) == indexed_sources
    assert len(cards) == 44 and len(conversations) == 25 and len(catalog) == 47
    assert {c['category'] for c in cards.values()} == {c['id'] for c in corpus['categories']}
    for card in cards.values():
        for ref in card['sources'] + card.get('evidence_claims', []):
            assert ref['source_id'] in sources, (card['id'], ref['source_id'])
        assert card['facts'] and card['guidance'] and 'pending' in card['review_status']
    evidence_map = []
    for c in conversations:
        assert len(c['messages']) == 6
        referenced, skus = set(), set()
        for i, m in enumerate(c['messages']):
            assert m['role'] == ('assistant' if i % 2 else 'user') and m['content']
            if i % 2:
                ref = m['reference']
                assert ref['action'] in ['clarify', 'recommend', 'no_match']
                assert set(ref['evidence_card_ids']) <= set(cards)
                assert set(ref['catalog_sku_ids']) <= set(catalog)
                assert set(ref['selected_sku_ids']) <= set(ref['catalog_sku_ids'])
                for sku in ref['selected_sku_ids']:
                    assert ref['action'] == 'recommend'
                    assert not any(v in mapping[sku]['identity_status'] for v in ['tentative', 'unresolved'])
                referenced.update(ref['evidence_card_ids']); skus.update(ref['catalog_sku_ids'])
        linked = sorted({ref['source_id'] for key in referenced for ref in cards[key]['sources']})
        evidence_map.append({'id': c['id'], 'title': c['title'], 'project_family': c['scenario_family'], 'opening_request': c['messages'][0]['content'], 'final_request': c['messages'][4]['content'], 'reference_action': c['messages'][5]['reference']['action'], 'cards': sorted(referenced), 'sources': linked, 'catalog_skus': sorted(skus), 'known_gaps': c.get('known_gaps', []), 'words': sum(len(m['content'].split()) for m in c['messages'])})
    state = read(PROJECT / 'research/retailer-review/adafruit-pi-20260907/workspace.json')
    before = read(PROJECT / 'research/retailer-review/adafruit-pi-20260907/workspace.json.before-research-v2-182.json')
    assert [r for r in state['records'] if r['kind'] == 'catalog'] == [r for r in before['records'] if r['kind'] == 'catalog']
    assert sum(r['kind'] == 'catalog' and r['status'] == 'accepted' for r in state['records']) == 47
    for path, expected in state['baseFingerprints'].items():
        assert hashlib.sha256(Path(path).read_bytes()).hexdigest() == expected, path
    for r in state['records']:
        if r['kind'] == 'research':
            assert r['data'] == cards[r['id']]
        if r['kind'] == 'conversations':
            assert r['data'] == next(c for c in conversations if c['id'] == r['id'])
    old_cards = read(OLD / 'corpus.json')['cards']
    old_conversations = read(PROJECT / 'research/raspberry-pi-conversations/2026-09-07/conversations.json')['conversations']
    prose = lambda c: sum(len((c.get(k) or '').split()) for k in ['facts', 'guidance', 'clarifying_question', 'limitations'])
    report = {
        'verified_at': datetime.now(timezone.utc).isoformat(), 'scope': 'Structural/provenance smoke checks; no independent factual review, hardware trial, answer-model evaluation or training.',
        'counts': {'cards': len(cards), 'sources': len(sources), 'categories': len(corpus['categories']), 'conversations': len(conversations), 'messages': 150, 'reference_answers': 75, 'catalog_acceptances_preserved': 47, 'chunks': dict(Counter(c['kind'] for c in chunks))},
        'before_after_words': {'card_prose': [sum(prose(c) for c in old_cards), sum(prose(c) for c in cards.values())], 'conversation_content': [sum(len(m['content'].split()) for c in old_conversations for m in c['messages']), sum(e['words'] for e in evidence_map)]},
        'conversation_word_range': [min(e['words'] for e in evidence_map), max(e['words'] for e in evidence_map)],
        'all_references_resolve': True, 'all_source_records_have_indexed_passages': True, 'original_fingerprints_unchanged': len(state['baseFingerprints']), 'workspace_version': state['version'], 'training_started': False,
        'capture_limits': [{'source_id': s['id'], 'metadata': read(ROOT / s['snapshot_metadata'])} for s in sources.values() if (lambda m: m.get('partial') or m.get('fetch_error'))(read(ROOT / s['snapshot_metadata']))],
    }
    write(ROOT / 'verification.json', report)
    write(ROOT / 'scenario-evidence-map.json', evidence_map)
    lines = ['# Scenario-to-evidence map', '', '25 synthetic development scenarios. Reference links establish traceability, not independent proof that every answer is correct. Human review is pending.', '']
    for e in evidence_map:
        lines.extend([f'## {e["id"]} — {e["title"]}', '', f'**Opening request:** {e["opening_request"]}', '', f'**Final request:** {e["final_request"]}', '', f'**Reference outcome:** {e["reference_action"]}. {e["words"]} words across three exchanges.', '', '**Research cards:** ' + ', '.join(e['cards']), '', '**Sources:**', ''])
        lines.extend(f'- [{sources[sid]["title"]}]({sources[sid]["url"]}) — {sid}' for sid in e['sources'])
        lines.extend(['', '**Known gaps:** ' + '; '.join(e['known_gaps']), ''])
    (ROOT / 'SCENARIO-EVIDENCE-MAP.md').write_text('\n'.join(lines), encoding='utf-8')
    print(json.dumps({k: v for k, v in report.items() if k != 'capture_limits'}, indent=2))


if __name__ == '__main__':
    main()
