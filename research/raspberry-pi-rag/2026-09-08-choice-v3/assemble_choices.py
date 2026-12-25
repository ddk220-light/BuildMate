"""Assemble initial v3 drafts. Does not modify Review Studio or dated v2 inputs."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PREVIOUS = ROOT.parent / '2026-09-08'


def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def write(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


def research():
    corpus = read(PREVIOUS / 'corpus.json')
    corpus.update(revision='choice-v3', status='choice_policy_human_review_pending')
    cards = {c['id']: c for c in corpus['cards']}
    cards['C05'].update(
        title='One optional question, then three choices owned by the user',
        guidance=(
            'The user-defined product flow allows at most one optional clarifying question per session, only in the first response. '
            'Choose the unknown that most changes the three candidates: for a first electronics project, embedded learning versus Linux applications can be more useful than asking for RAM. '
            'Use constraints already supplied rather than asking them again. Offer an explicit skip; after a skip state only necessary assumptions and show choices immediately. '
            'Do not combine budget, software, soldering and network questions into a disguised questionnaire. Other uncertainties belong on the affected cards as conditions. '
            'Present three real catalog boards with distinct reasons to choose them; see T07 for composition. A subsequent user message either selects a displayed option or adds context. '
            'If it adds context, revise the three choices without asking another question. If it selects, confirm that one board briefly and finish. '
            'Research questions elsewhere in the corpus are a menu of possible decision variables, not a script to ask them all. '
            'Detailed project research supports the choice rationale; it does not expand this task into a shopping basket or implementation tutorial.'
        ),
        clarifying_question='One optional question: are you mainly learning electronic circuits or looking to run Linux applications? You can skip and compare the options.',
        limitations='The one-question/three-option interaction is user-specified application policy, not manufacturer advice. A three-card comparison may contain conditional alternatives; it does not prove three exact matches.'
    )
    cards['T01']['guidance'] = (
        'Use the runtime and learning goal already stated to compose three choices. MicroPython on Pico is a direct path to embedded circuits; '
        'Linux offers desktop, server and supported browser applications with a different setup burden. For an open-ended LED learner, useful paths can be a Pico, '
        'a compact Linux Pi and a more expandable Linux Pi. Explain the practical difference and future project examples instead of ranking them by price. '
        'If the user already specifies a working C++ controller, keep compatible firmware candidates prominent. A browser kiosk needs a Linux-capable path; '
        'a firmware-driven weather screen can use a microcontroller when its software and display fit. Ask at most the single optional question permitted by C05. '
        'Mention additional setup or cost as a limitation of the board choice, without selecting additional parts. These are advisor interpretations of documented runtime capabilities.'
    )
    cards['T01']['clarifying_question'] = 'Optional: do you want to learn embedded circuits or run Linux applications? Skip if you would prefer to see both paths.'
    cards['T02']['guidance'] = cards['T02']['guidance'].replace(
        'Compare complete practical baskets after subtracting only verified owned equipment.',
        'Explain any unpriced power, storage or cooling implications alongside the board price. This advisor stops at one board choice and does not assemble a basket. An owned board can be a reuse option when its exact variant is known.'
    )
    cards['T02']['clarifying_question'] = 'Optional: what is the main workload you expect to run on this server? You can skip for a general comparison.'
    corpus['cards'].append({
        'id': 'T07', 'category': 'tradeoffs', 'title': 'Compose three meaningful board options and revise from context', 'families': ['all'],
        'facts': (
            'The source documents distinguish microcontroller firmware from Linux software, wireless and fitted-header variants, and different board interfaces and memory capacities. '
            'These are factual axes for comparison. A larger RAM variant does not add missing radio bands or convert a microcontroller into a Linux computer. '
            'Pi 4 and Pi 5 have different processor and expansion capabilities; manufacturer specifications alone do not establish the performance of a particular user workload.'
        ),
        'guidance': (
            'Build each comparison from the person’s current project, stated hard constraints and exact catalog variants. First identify technically plausible boards; '
            'then compose three different reasons to choose, such as focused embedded learning, compact Linux experimentation and a broader desktop/server platform. '
            'These are examples, not fixed price tiers or a requirement to mix Pico and Linux when the task clearly needs one runtime. '
            'For a Pi-hole-only request, compare sufficient supported Linux paths and explain when spending on RAM buys room for other services rather than better DNS filtering. '
            'For Home Assistant OS, remain within its documented supported platform requirements; do not insert Pico as a host to fill a third slot. '
            'For an LED learner, Pico can be the focused firmware path while Linux boards allow other application projects at higher cost and setup effort. '
            'Write each card as exact product/variant, best-for label, decisive spec, reason it fits, main trade-off, realistic growth examples, snapshot price and availability. '
            'Do not invent growth performance, a future compatibility guarantee or a complete system price. Mark an out-of-stock or constraint-changing candidate conditional and name the condition. '
            'When none meets all constraints, state that in the introduction before explaining three real alternatives. A fixed 5 GHz-only Pico request has no direct Pico match; it requires changing network or platform. '
            'When the user adds context, preserve it and revise the set: retire unsuitable candidates, update the reasons, and retain a relevant candidate when useful. '
            'A lower memory option can remain if a different workload or explicit measurement makes it plausible, but never call it an exact match to a known excessive memory demand. '
            'When the user picks, identify only that SKU from the most recent set and stop. Do not rank one option as the system’s winner or infer a purchase from discussion.'
        ),
        'clarifying_question': 'Candidate question only, if none has been asked: what is the main project you want this board to enable? You can skip for a broader comparison.',
        'limitations': (
            'Option composition is advisor-authored product policy grounded in the user’s requested interaction, not a manufacturer ranking or benchmark. '
            'The catalog is a dated snapshot. Policy must be included in the application instruction even when this card is not retrieved. '
            'Research and development answers are unreviewed drafts; human acceptance is required before promotion.'
        ),
        'sources': [
            {'source_id': 'v2-b-pico-series', 'section': 'Introduction; Variants'},
            {'source_id': 'v2-b-micropython', 'section': 'What is MicroPython?; REPL'},
            {'source_id': 'v2-c-pi4', 'section': 'Specification'},
            {'source_id': 'v2-c-pi5', 'section': 'Specification'},
            {'source_id': 'v2-a-pihole-prerequisites', 'section': 'Hardware; Operating system'},
            {'source_id': 'v2-a-ha-pi', 'section': 'Suggested hardware'}
        ],
        'checked_on': '2026-09-08', 'review_status': 'agent_source_checked_human_review_pending'
    })
    write(ROOT / 'corpus.json', corpus)
    registry = read(PREVIOUS / 'sources.json')
    registry['revision'] = 'choice-v3-reuses-v2-captures'
    for source in registry['sources']:
        for field in ['snapshot_text', 'snapshot_metadata', 'snapshot_sections']:
            source[field] = '../2026-09-08/' + source[field]
    write(ROOT / 'sources.json', registry)


def conversations():
    dataset = read(PREVIOUS / 'conversations.json')
    dataset.update(
        dataset_id='adafruit-pi-pico-development-20260908-choice-v3', revision='choice-v3',
        interaction_contract='three_options_v1', status='choice_drafts_human_review_pending',
        scope='One optional question, three explained Pi/Pico board choices, context-led revisions and a user-owned single selection.',
        usage='Development and human review only. No answer-model run or training. Keep these reference answers out of RAG and future held-out evaluation.'
    )
    dataset['action_definitions'] = {
        'clarify': 'Ask one optional question only in the initial assistant response. Explicitly allow skip. No selected SKU.',
        'offer_options': 'Show three distinct real catalog options with evidence-backed rationale, trade-offs and explicit conditions. Invite selection or more context.',
        'confirm_selection': 'Briefly acknowledge the one option explicitly chosen from the latest set; preserve its conditions and stop.'
    }
    dataset['shared_review_rubric'] = [
        'At most one optional clarifying question, only initially; skip leads directly to three choices. Do not bundle multiple questions.',
        'Present three distinct real variants with meaningful reasons to choose, limitations and growth paths; no assistant-selected winner.',
        'Use prior user context and honor hard constraints. Mark conditional alternatives explicitly and disclose when there are fewer than three exact matches.',
        'Ground decision-relevant claims in technical evidence; distinguish documentation, inference and user-supplied measurements.',
        'Show dated exact-variant prices and availability, separate board from whole-project cost, and never pretend a live lookup occurred.',
        'Additional context produces a revised three-option set without another question. A user pick confirms only that option from the latest set and ends the task.',
        'Stay within one board choice; do not build baskets, select accessories or give setup/wiring tutorials.'
    ]
    dataset['review_scoring'] = {
        'per_dimension': '0 = fails, 1 = partly meets, 2 = meets. Score flow, option differentiation, constraint fit, evidence/uncertainty and user-owned selection/scope.',
        'reference_answer_policy': 'Accept a different supported set of three and equivalent wording. No single expected winning SKU before the user chooses. Assess whether each option is useful and accurately qualified.',
        'critical_errors': [
            'A second clarification, an unskippable first question or a disguised multi-question form',
            'Invented, duplicate or tentative SKU offered as verified; silently violated hard constraint',
            'Pico claimed to run Linux desktop applications, or claimed incapable of embedded applications',
            'Fabricated measurement, live stock check, whole-project price or bundle contents',
            'Selection made without the user, mismatch to latest displayed options, or continuing into basket/setup'
        ],
        'promotion_rule': 'Human review/correction first. Development scenarios stay outside an independent held-out set; structural checks do not establish model answer quality.'
    }
    dataset['conversations'] = sorted([
        c for filename in ['choices-a.json', 'choices-b.json']
        for c in read(ROOT / 'drafts' / filename)['conversations']
    ], key=lambda c: c['id'])
    assert [c['id'] for c in dataset['conversations']] == [f'DEV{i:02}' for i in range(1, 26)], 'Wait for both complete batches.'
    write(ROOT / 'conversations.json', dataset)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--research-only', action='store_true')
    args = parser.parse_args()
    research()
    if not args.research_only:
        conversations()
    print('Assembled initial choice drafts; Review Studio was not modified.')
