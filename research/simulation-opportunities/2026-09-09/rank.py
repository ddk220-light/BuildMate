"""Reproduce the research ranking; ratings are analyst judgments, not measurements."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DOMAINS = ['energy', 'finance', 'healthcare', 'pets', 'lego', 'electronics',
           'home_automation', 'garden', 'home_space', 'mobility', 'fabrication', 'business',
           'erp', 'logistics', 'marketing', 'cloud_it', 'manufacturing', 'workforce']
WEIGHTS = {
    'balanced': dict(decision_value=20, fidelity=20, data=15, visual=15, scope=10, commercial=10, trust=10),
    'prototype': dict(decision_value=15, fidelity=20, data=15, visual=15, scope=25, commercial=5, trust=5),
    'business': dict(decision_value=25, fidelity=10, data=10, visual=10, scope=5, commercial=30, trust=10),
}
B2B_DOMAINS = {'business', 'erp', 'logistics', 'marketing', 'cloud_it', 'manufacturing', 'workforce'}

def main():
    candidates, sources, domains = [], [], []
    for domain in DOMAINS:
        source = json.loads((ROOT / f'{domain}.json').read_text(encoding='utf-8-sig'))
        assert len(source['ideas']) == 10, (domain, len(source['ideas']))
        source_ids = {s['id'] for s in source['sources']}
        assert len(source_ids) == len(source['sources']), domain
        for s in source['sources']:
            assert s['url'].startswith('https://') or s['url'].startswith('http://'), s
            sources.append(dict(s, key=f'{domain}:{s["id"]}', domain=domain))
        for idea in source['ideas']:
            assert set(idea['source_ids']) <= source_ids, (domain, idea['id'])
            assert idea['source_ids'], idea['id']
            assert idea['gate'] in ('pass', 'conditional', 'defer'), idea['id']
            assert set(idea['scores']) == set(WEIGHTS['balanced']), idea['id']
            assert all(isinstance(n, (int, float)) and 1 <= n <= 5 for n in idea['scores'].values()), idea['id']
            candidates.append(dict(idea, domain=domain, initial_scores=idea['scores'].copy(), source_keys=[f'{domain}:{s}' for s in idea['source_ids']]))
        domains.append(dict(domain=domain, summary=source['summary']))
    assert len(candidates) == len(DOMAINS) * 10
    assert len({i['id'] for i in candidates}) == len(DOMAINS) * 10
    overrides_path = ROOT / 'rating-review.json'
    overrides = json.loads(overrides_path.read_text(encoding='utf-8')) if overrides_path.exists() else {}
    assert set(overrides) <= {i['id'] for i in candidates}
    for idea in candidates:
        review = overrides.get(idea['id'], {})
        idea['scores'].update(review.get('scores', {}))
        idea['gate'] = review.get('gate', idea['gate'])
        idea['review_note'] = review.get('reason', '')
        for key, weights in WEIGHTS.items():
            assert sum(weights.values()) == 100
            idea[f'{key}_score'] = round(sum(idea['scores'][k] * w for k, w in weights.items()) / 5, 1)
    # Ranking is score-first; gates remain visible and can exclude an idea from the shortlist.
    for profile in WEIGHTS:
        for rank, idea in enumerate(sorted(candidates, key=lambda i: (-i[f'{profile}_score'], i['id'])), 1):
            idea[f'{profile}_rank'] = rank
    candidates.sort(key=lambda i: i['balanced_rank'])
    b2b = sorted([i for i in candidates if i['domain'] in B2B_DOMAINS], key=lambda i: (-i['business_score'], i['id']))
    for n, idea in enumerate(b2b, 1):
        idea['dedicated_b2b_rank'] = n
    result = dict(weights=WEIGHTS, rating_basis='Analyst judgment; not measured market evidence. Ties use stable idea IDs.', domains=domains, ideas=candidates, sources=sources)
    (ROOT / 'ranked-ideas.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
    rows = ['# Full opportunity ranking', '', 'Scores are analyst judgments out of 100. Equal scores are ties; row order within ties uses stable IDs. Gates and shared opportunity families are considered separately in the ten-item shortlist.', '', '| Rank | Idea | Domain | Score | Gate |', '|---:|---|---|---:|---|']
    rows += [f'| {i["balanced_rank"]} | {i["id"]}: {i["title"].replace("|", "/")} | {i["domain"]} | {i["balanced_score"]:g} | {i["gate"]} |' for i in candidates]
    (ROOT / 'full-ranking.md').write_text('\n'.join(rows) + '\n', encoding='utf-8')
    business_rows = ['# Full ranking of the 70 dedicated B2B ideas', '', 'Seven business specialists, ten ideas each. Business-first weights; analyst judgments, not measured demand. Crossovers in other domains remain in the overall 180-idea inventory.', '', '| Rank | Idea | Domain | Score | Gate |', '|---:|---|---|---:|---|']
    business_rows += [f'| {i["dedicated_b2b_rank"]} | {i["id"]}: {i["title"].replace("|", "/")} | {i["domain"]} | {i["business_score"]:g} | {i["gate"]} |' for i in b2b]
    (ROOT / 'b2b-ranking.md').write_text('\n'.join(business_rows) + '\n', encoding='utf-8')
    print(json.dumps(dict(domains=len(domains), ideas=len(candidates), source_records=len(sources), unique_source_urls=len({s['url'] for s in sources}), top15=[dict(id=i['id'], title=i['title'], score=i['balanced_score'], gate=i['gate']) for i in candidates[:15]]), ensure_ascii=False))

if __name__ == '__main__':
    main()
