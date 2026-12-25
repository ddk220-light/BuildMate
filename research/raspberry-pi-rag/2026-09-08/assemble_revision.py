"""Assemble the researched drafts into a versioned, reviewable corpus.

Run after the three topic drafts are complete. Does not edit the Review Studio.
"""
import hashlib
from collections import Counter
from copy import deepcopy
from pathlib import Path
from capture_sources import ROOT, OLD, read, write, normalized_url

PROJECT = ROOT.parents[2]


def assemble():
    drafts = [read(ROOT / 'drafts' / f'{name}.json') for name in ['linux', 'pico', 'servers']]
    cards = sorted([c for d in drafts for c in d['cards']], key=lambda c: c['id'])
    conversations = sorted([c for d in drafts for c in d['conversations']], key=lambda c: c['id'])
    old_sources = read(OLD / 'sources.json')['sources']
    offered = [s for d in drafts for s in d['sources']]
    lookup = {s['id']: s for s in offered + old_sources}
    # An older ID in a draft points to the refreshed URL version in this revision.
    for c in cards:
        for ref in c['sources']:
            source = lookup[ref['source_id']]
            if not source['id'].startswith('v2-'):
                source = {k: v for k, v in source.items() if k not in ['snapshot_text', 'snapshot_metadata', 'web_evidence']}
                source['id'] = 'v2-' + source['id']
                source['checked_on'] = '2026-09-08'
                offered.append(source)
    by_url, aliases = {}, {}
    for s in offered:
        key = normalized_url(s['url'])
        if key in by_url:
            found = by_url[key]
            found['sections_of_interest'] = sorted(set(found.get('sections_of_interest', []) + s.get('sections_of_interest', [])))
        else:
            found = by_url[key] = deepcopy(s)
        aliases[s['id']] = found['id']
    for s in old_sources:
        key = normalized_url(s['url'])
        if key in by_url:
            aliases[s['id']] = by_url[key]['id']
    def remap(value):
        if isinstance(value, list):
            for child in value:
                remap(child)
        if isinstance(value, dict):
            for key, child in value.items():
                if key == 'source_id':
                    value[key] = aliases[child]
                elif key == 'source_ids':
                    value[key] = [aliases[sid] for sid in child]
                else:
                    remap(child)
    remap(cards)
    sources = list(by_url.values())
    for source in sources:
        key = hashlib.sha256(normalized_url(source['url']).encode()).hexdigest()[:16]
        source.update(snapshot_text=f'capture-cache/{key}/body.txt', snapshot_metadata=f'capture-cache/{key}/metadata.json', snapshot_sections=f'capture-cache/{key}/sections.json', capture_status='captured')
    original = read(OLD / 'corpus.json')
    original.update(cards=cards, checked_on='2026-09-08', status='expanded_project_research_human_review_pending', revision='project-research-v2')
    write(ROOT / 'corpus.json', original)
    write(ROOT / 'sources.json', {'revision': 'project-research-v2', 'checked_on': '2026-09-08', 'sources': sources, 'source_id_aliases': aliases})
    conv = read(PROJECT / 'research/raspberry-pi-conversations/2026-09-07/conversations.json')
    conv.update(conversations=conversations, dataset_id='adafruit-pi-pico-development-20260908-v2', status='expanded_development_drafts_human_review_pending', revision='project-research-v2', created_on='2026-09-08', inputs={'catalog': '../../raspberry-pi-spike/2026-09-07/catalog-normalized.json', 'corpus': 'corpus.json', 'sources': 'sources.json', 'offer_mappings': '../2026-09-07/offer-mappings.json'})
    write(ROOT / 'conversations.json', conv)
    write(ROOT / 'research-notes.json', {'revision': 'project-research-v2', 'notes': [d.get('research_notes', []) for d in drafts]})
    assert len(cards) == len({c['id'] for c in cards}) == 44
    assert len(conversations) == len({c['id'] for c in conversations}) == 25
    assert all(len(c['messages']) == 6 for c in conversations)
    print({'cards': len(cards), 'categories': dict(Counter(c['category'] for c in cards)), 'sources': len(sources), 'conversations': len(conversations)})


if __name__ == '__main__':
    assemble()
