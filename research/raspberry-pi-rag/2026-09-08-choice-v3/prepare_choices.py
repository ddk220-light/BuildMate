"""Prepare v3 review/replay artifacts. No network, inference or training.

Default: this version's initial drafts. After review, pass both --input-dir
(a frozen Studio snapshot) and --output-dir (a separate derived directory).
"""
import argparse
import hashlib
import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OPTION_FIELDS = ('id', 'sku_id', 'product_name', 'best_for', 'key_spec', 'why_it_fits',
                 'tradeoff', 'growth_examples', 'price_usd', 'price_checked_on',
                 'availability', 'fit_status', 'condition')


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def write(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def require(ok, label):
    if not ok:
        raise ValueError(label)


def public_message(message):
    """Preserve exactly the visible answer/selection, excluding evaluation labels."""
    if message['role'] == 'user':
        body = {'text': message['content'], 'selection': message['selection']} if message.get('selection') else message['content']
    else:
        ref = message['reference']
        body = {'action': ref['action'], 'content': message['content'],
                'options': [{k: option[k] for k in OPTION_FIELDS if k in option} for option in ref.get('options', [])]}
        if ref['action'] == 'confirm_selection':
            body['selected_sku_id'] = ref['selected_sku_ids'][0]
    return {'role': message['role'], 'content': body if isinstance(body, str) else json.dumps(body, ensure_ascii=False)}


def make_case(conversation, index):
    message = conversation['messages'][index]
    return {
        'case_id': f"{conversation['id']}-A{index // 2 + 1}",
        'conversation_id': conversation['id'], 'split': 'development', 'mode': 'reference_history_replay',
        'input_messages': [public_message(m) for m in conversation['messages'][:index]],
        'reference_output': public_message(message)['content'],
        'grading_reference': message['reference'], 'actual_response': None
    }


def validate(conversation, offers, cards):
    cid, messages = conversation['id'], conversation['messages']
    options_only = conversation.get('interaction_contract') == 'three_options_v2'
    require(options_only or conversation.get('interaction_contract') == 'three_options_v1', f'{cid}: wrong contract')
    require(len(messages) in ((2, 4) if options_only else (4, 6, 8)), f'{cid}: unexpected message count')
    if options_only:
        require(messages[-1]['reference']['action'] == 'offer_options', f'{cid}: end with three options')
        require(not any(m.get('selection') or m.get('reference', {}).get('action') == 'confirm_selection' for m in messages), f'{cid}: stop before selection')
        require(len(messages) == 2 or messages[1]['reference']['action'] == 'clarify', f'{cid}: extra exchange must clarify')
    latest, clarified, picked = {}, False, False
    for index, message in enumerate(messages):
        label = f'{cid} message {index + 1}'
        require(message['role'] == ('user' if index % 2 == 0 else 'assistant') and message['content'].strip(), label)
        if index % 2 == 0:
            selection = message.get('selection')
            if selection:
                require(latest.get(selection['option_id'], {}).get('sku_id') == selection['sku_id'], label + ': selection differs from latest set')
            continue
        ref = message['reference']
        require(not picked, label + ': session continued after confirmation')
        require(set(ref['evidence_card_ids']) <= cards.keys() and bool(ref['evidence_card_ids']), label + ': unknown/missing card')
        require(set(ref['catalog_sku_ids']) <= offers.keys(), label + ': unknown SKU')
        require(set(ref['selected_sku_ids']) <= set(ref['catalog_sku_ids']), label + ': missing selected catalog reference')
        require(ref['must_cover'] and ref['must_avoid'], label + ': missing criteria')
        options, action = ref.get('options', []), ref['action']
        user_pick = messages[index - 1].get('selection')
        if user_pick:
            require(action == 'confirm_selection', label + ': explicit selection must be acknowledged')
        if action == 'clarify':
            require(index == 1 and not clarified and 'skip' in message['content'].lower(), label + ': clarification must be initial and skippable')
            require(message['content'].count('?') <= 1, label + ': multiple questions')
            clarified = True
        elif action == 'offer_options':
            require(len(options) == 3 and [o['id'] for o in options] == ['A', 'B', 'C'], label + ': three A/B/C cards required')
            require(len({o['sku_id'] for o in options}) == 3, label + ': duplicate board')
            for option in options:
                require(all(k in option for k in OPTION_FIELDS), label + ': missing visible field')
                sku = option['sku_id']
                require(sku in offers and sku != '2733', label + ': unverified SKU')
                offer = offers[sku]
                require(option['product_name'] == offer['name'] and option['price_usd'] == offer['price_usd'], label + ': catalog identity/price mismatch')
                require(option['availability'] == offer['availability'] and option['price_checked_on'] == '2026-09-07', label + ': snapshot mismatch')
                require(option['fit_status'] in ('fit', 'conditional'), label + ': invalid fit status')
                require(bool(option['condition']) == (option['fit_status'] == 'conditional'), label + ': condition required only on conditional card')
                require(sku in ref['catalog_sku_ids'], label + ': option missing from reference union')
                require(option['evidence_card_ids'] and set(option['evidence_card_ids']) <= set(ref['evidence_card_ids']), label + ': option evidence missing from reference union')
            latest = {o['id']: o for o in options}
        elif action == 'confirm_selection':
            require(user_pick and latest.get(user_pick['option_id'], {}).get('sku_id') == user_pick['sku_id'], label + ': no matching explicit user choice')
            require(ref['selected_sku_ids'] == [user_pick['sku_id']], label + ': wrong confirmed SKU')
            require(index == len(messages) - 1, label + ': stop after single pick')
            picked = True
        else:
            raise ValueError(label + ': unknown action')
        if action != 'offer_options':
            require(not options, label + ': options on wrong action')
        if action != 'confirm_selection':
            require(not ref['selected_sku_ids'], label + ': premature winner')
    require(latest, cid + ': no choice set')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input-dir', type=Path)
    parser.add_argument('--output-dir', type=Path)
    args = parser.parse_args()
    if bool(args.input_dir) != bool(args.output_dir):
        parser.error('Supply both snapshot input and separate output directories.')
    input_dir = args.input_dir.resolve() if args.input_dir else ROOT
    output_dir = args.output_dir.resolve() if args.output_dir else ROOT
    require(not args.input_dir or input_dir != output_dir, 'Keep frozen snapshot and derivative output separate.')
    dataset_path = input_dir / 'conversations.json'
    dataset = read(dataset_path)
    manifest = read(input_dir / 'manifest.json') if args.input_dir else None
    paths = {key: (input_dir / value).resolve() for key, value in dataset['inputs'].items()}
    inputs = {key: read(path) for key, path in paths.items()}
    offers = {str(x['sku_id']): x for x in inputs['catalog']['products']}
    cards = {x['id']: x for x in inputs['corpus']['cards']}
    sources = {x['id']: x for x in inputs['sources']['sources']}
    conversations = dataset['conversations']
    if manifest:
        require(set(manifest['conversationIds']) <= {c['id'] for c in conversations}, 'Missing selected snapshot conversation')
        conversations = [c for c in conversations if c['id'] in manifest['conversationIds']]
    else:
        require(len(conversations) == 25, 'Expected 25 initial drafts')
    require(dataset['split'] == 'development', 'Development only')
    require(len({c['id'] for c in conversations}) == len(conversations), 'Duplicate IDs')
    cases, used_cards, used_offers, actions, lengths = [], set(), set(), Counter(), Counter()
    lines = ['# Pi/Pico single-pick development conversations', '',
             'Synthetic reference examples, not observed model answers. Human review status comes from the input dataset. No training has run.', '',
             'Board prices and stock are the saved September 7, 2026 snapshot. Choice cards are the visible answer; internal grading labels are excluded from model replay input.', '',
             '## Review criteria', '', *['- ' + x for x in dataset['shared_review_rubric']], '']
    for conversation in conversations:
        validate(conversation, offers, cards)
        review = conversation['review']
        require(review['status'] in ('human_review_pending', 'changes_requested', 'human_reviewed'), 'Invalid review state')
        if review['status'] == 'human_reviewed':
            require(review['reviewer'] and review['reviewed_at'], 'Missing human review provenance')
        lengths[len(conversation['messages'])] += 1
        lines += [f"## {conversation['id']} — {conversation['title']}", '', f"Review: {review['status']}", '']
        for index, message in enumerate(conversation['messages']):
            lines += [f"**{message['role'].title()}:** {message['content']}", '']
            if message.get('selection'):
                lines += [f"Explicit selection: {message['selection']['option_id']} / SKU {message['selection']['sku_id']}", '']
            if message['role'] == 'user':
                continue
            ref = message['reference']
            cases.append(make_case(conversation, index))
            actions[ref['action']] += 1
            used_cards.update(ref['evidence_card_ids'])
            used_offers.update(ref['catalog_sku_ids'])
            for option in ref['options']:
                lines += [f"### {option['id']} · {option['product_name']} · ${option['price_usd']:.2f}", '',
                          f"**Best for:** {option['best_for']}", '', f"**Key spec:** {option['key_spec']}", '',
                          option['why_it_fits'], '', f"**Trade-off:** {option['tradeoff']}", '',
                          '**Could grow into:** ' + '; '.join(option['growth_examples']), '',
                          f"SKU {option['sku_id']} · {option['availability']} on {option['price_checked_on']} · {option['fit_status']}", '']
                if option['condition']:
                    lines += ['**Condition:** ' + option['condition'], '']
            links = []
            for card_id in ref['evidence_card_ids']:
                for source in cards[card_id]['sources']:
                    require(source['source_id'] in sources, 'Missing source')
                    s = sources[source['source_id']]
                    links.append(f"[{card_id}: {s['title']}]({s['url']})")
            lines += ['Evidence: ' + '; '.join(dict.fromkeys(links)), '',
                      'Review requirements: ' + ' '.join(ref['must_cover']), '']
        lines += ['Known gaps: ' + ' '.join(conversation['known_gaps']), '']
    output_dir.mkdir(parents=True, exist_ok=True)
    for name, rows in [('conversations.jsonl', conversations), ('turn-cases.jsonl', cases)]:
        (output_dir / name).write_text(''.join(json.dumps(row, ensure_ascii=False) + '\n' for row in rows), encoding='utf-8')
    (output_dir / 'REVIEW.md').write_text('\n'.join(lines), encoding='utf-8')
    (output_dir / 'ADVISOR-CONTRACT.md').write_text((ROOT / 'ADVISOR-CONTRACT.md').read_text(encoding='utf-8'), encoding='utf-8')
    write(output_dir / 'catalog-context.json', {'status': 'saved_snapshot_not_live', 'offers': [offers[sku] for sku in sorted(used_offers)]})
    write(output_dir / 'evaluation-rubric.json', {'rubric': dataset['shared_review_rubric'], 'scoring': dataset['review_scoring']})
    report = {
        'dataset_id': dataset['dataset_id'], 'structural_smoke_check': 'passed',
        'conversations': len(conversations), 'messages': sum(len(c['messages']) for c in conversations),
        'assistant_reference_targets': len(cases), 'action_counts': dict(actions), 'message_count_distribution': dict(lengths),
        'option_sets': actions['offer_options'], 'distinct_cards_referenced': len(used_cards),
        'distinct_catalog_offers_referenced': len(used_offers),
        'review_status_counts': dict(Counter(c['review']['status'] for c in conversations)),
        'inputs': {key: {'path': str(path), 'sha256': hashlib.sha256(path.read_bytes()).hexdigest()} for key, path in {**paths, 'conversations': dataset_path}.items()},
        'snapshot': manifest, 'training_started': False, 'model_answer_generation_run': False,
        'limits': ['Natural-language correctness, useful differentiation and constraint compliance still require human review.',
                   'Replay uses prior reference responses. It is not a measured autonomous advisor run.',
                   'Supply ADVISOR-CONTRACT.md as system instruction, user-visible replay as history, and retrieve evidence from the user context. Never give grading_reference or reference_output to the answer model.',
                   'Catalog context is a separate candidate pool, not proof of present stock. Held-out scenarios must remain separate.']
    }
    write(output_dir / 'verification.json', report)
    print(json.dumps({key: report[key] for key in ['structural_smoke_check', 'conversations', 'messages', 'assistant_reference_targets', 'action_counts', 'message_count_distribution']}, indent=2))


if __name__ == '__main__':
    main()
