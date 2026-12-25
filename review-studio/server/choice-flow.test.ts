import test from 'node:test';
import assert from 'node:assert/strict';
import type { Data, Kind, ReviewRecord } from '../shared/types.ts';
import { dependencyRevisions, directDependencies, object, objects, refreshRecords } from './domain.ts';

function record(kind: Kind, id: string, data: Data): ReviewRecord {
  return { key: `${kind}/${id}`, id, kind, title: id, data, original: structuredClone(data), revision: 1, status: 'pending', notes: [], history: [], acceptance: null, dependencies: [], issues: [], ready: false };
}

function option(id: string, sku: string, extra: Data = {}): Data {
  return { id, sku_id: sku, product_name: `Board ${sku}`, best_for: 'A small sensor project', key_spec: 'Documented digital GPIO', why_it_fits: 'Runs the requested sensor loop.', tradeoff: 'No full Linux desktop.', growth_examples: ['Temperature logger', 'Button controller'], price_usd: 6, price_checked_on: '2026-09-07', availability: 'in_stock', fit_status: 'fit', condition: '', evidence_card_ids: ['F01'], ...extra };
}

const user = (content: string, selection?: Data): Data => ({ role: 'user', content, ...(selection ? { selection } : {}) });
const assistant = (action: string, options: Data[] = [], selected: string[] = []): Data => ({ role: 'assistant', content: action === 'clarify' ? 'Do you need wireless? You can skip this question.' : action === 'confirm_selection' ? 'You picked Board 2.' : 'Pick A, B or C, or share more context.', reference: { action, options, selected_sku_ids: selected, catalog_sku_ids: [...new Set([...options.map(card => String(card.sku_id)), ...selected])], evidence_card_ids: ['C05', 'F01'], must_cover: [], must_avoid: [] } });
const offer = (thirdSku = '3') => assistant('offer_options', [option('A', '1'), option('B', '2'), option('C', thirdSku)]);
const pick = () => user('B, please.', { option_id: 'B', sku_id: '2' });
const confirm = () => assistant('confirm_selection', [], ['2']);

function fixture(messages: Data[]) {
  const conversation = record('conversations', 'DEV01', { interaction_contract: 'three_options_v1', messages });
  const records = [...['1', '2', '3', '4', '2733'].map(id => record('catalog', id, { offer: { name: `Board ${id}` }, mapping: { identity_status: id === '2733' ? 'tentative' : 'confirmed' } })), ...['F01', 'C05'].map(id => record('research', id, { title: id, sources: [] })), conversation];
  refreshRecords(records);
  return { conversation, records, issues: () => { refreshRecords(records); return conversation.issues.filter(issue => !issue.includes('needs review (')); } };
}

test('review conversations can end at three options, directly or after a skipped clarification', () => {
  for (const messages of [[user('A sensor board.'), offer()], [user('A sensor board.'), assistant('clarify'), user('Skip.'), offer()]]) {
    const f = fixture(messages);
    f.conversation.data.interaction_contract = 'three_options_v2';
    assert.deepEqual(f.issues(), []);
  }
});

test('review conversations do not append a selection and confirmation after the options', () => {
  const f = fixture([user('A sensor board.'), offer(), pick(), confirm()]);
  f.conversation.data.interaction_contract = 'three_options_v2';
  assert.ok(f.issues().some(issue => /end with three options/i.test(issue)));
});

test('choice conversations support direct picks, one skippable clarification and context refinement', () => {
  const paths = [
    [user('A sensor board, please.'), offer(), pick(), confirm()],
    [user('A sensor board, please.'), assistant('clarify'), user('Skip.'), offer(), pick(), confirm()],
    [user('A sensor board, please.'), offer(), user('I also need wireless.'), offer('4')],
    [user('A sensor board, please.'), assistant('clarify'), user('Yes, wireless.'), offer(), user('More room to grow.'), offer('4'), pick(), confirm()],
  ];
  for (const messages of paths) assert.deepEqual(fixture(messages).issues(), [], `${messages.length} messages should be reviewable`);
});

test('a clarification is allowed only once, at the first assistant turn', () => {
  const f = fixture([user('A board.'), assistant('clarify'), user('Skip.'), assistant('clarify'), user('Pick for me.'), offer()]);
  assert.ok(f.issues().some(issue => /clarification.*first assistant|clarify.*first assistant/i.test(issue)));
  const late = fixture([user('A board.'), offer(), user('More context.'), assistant('clarify')]);
  assert.ok(late.issues().some(issue => /first assistant/i.test(issue)));
});

test('an offer requires three distinct real SKUs, A/B/C IDs and resolved product identity', () => {
  const f = fixture([user('A board.'), offer(), pick(), confirm()]);
  const ref = object(objects(f.conversation.data.messages)[1].reference);
  ref.options = [option('A', '1'), option('A', '1'), option('C', 'missing')];
  assert.ok(f.issues().some(issue => /three distinct/i.test(issue)));
  assert.ok(f.issues().some(issue => /A, B.*C/i.test(issue)));
  assert.ok(f.issues().some(issue => /missing.*does not exist|Missing reference: catalog\/missing/i.test(issue)));
  ref.options = [option('A', '1'), option('B', '2'), option('C', '2733')];
  assert.ok(f.issues().some(issue => /2733.*unresolved|2733.*tentative/i.test(issue)));
});

test('selection belongs to the user and must match the latest displayed option set', () => {
  const f = fixture([user('A board.'), offer(), user('More context.'), offer('4'), user('The old C.', { option_id: 'C', sku_id: '3' }), assistant('confirm_selection', [], ['3'])]);
  assert.ok(f.issues().some(issue => /latest.*option set/i.test(issue)));
  const missingPick = fixture([user('A board.'), offer(), user('Still thinking.'), confirm()]);
  assert.ok(missingPick.issues().some(issue => /explicit user selection/i.test(issue)));
  const wrongConfirmation = fixture([user('A board.'), offer(), pick(), assistant('confirm_selection', [], ['1'])]);
  assert.ok(wrongConfirmation.issues().some(issue => /match.*user selection/i.test(issue)));
  const early = fixture([user('A board.'), offer(), pick(), confirm()]);
  object(objects(early.conversation.data.messages)[1].reference).selected_sku_ids = ['1'];
  assert.ok(early.issues().some(issue => /only confirm_selection/i.test(issue)));
});

test('a user pick is confirmed immediately and ends the conversation', () => {
  const extra = fixture([user('A board.'), offer(), pick(), confirm(), user('Next.'), offer()]);
  assert.ok(extra.issues().some(issue => /end.*conversation|final assistant/i.test(issue)));
  const ignored = fixture([user('A board.'), offer(), pick(), offer()]);
  assert.ok(ignored.issues().some(issue => /confirm_selection.*user selection/i.test(issue)));
});

test('conditional options require a condition; a dated price snapshot remains valid', () => {
  const f = fixture([user('A board.'), offer(), pick(), confirm()]);
  const cards = objects(object(objects(f.conversation.data.messages)[1].reference).options);
  cards[0].fit_status = 'conditional';
  assert.ok(f.issues().some(issue => /conditional.*condition/i.test(issue)));
  cards[0].condition = 'Increase the budget to $6.';
  assert.deepEqual(f.issues(), []);
});

test('option-level catalog and evidence references must be in unions and invalidate acceptances', () => {
  const f = fixture([user('A board.'), offer(), pick(), confirm()]);
  const ref = object(objects(f.conversation.data.messages)[1].reference);
  ref.evidence_card_ids = ['C05'];
  ref.catalog_sku_ids = ['2'];
  assert.ok(directDependencies(f.conversation).includes('catalog/1'));
  assert.ok(directDependencies(f.conversation).includes('research/F01'));
  assert.ok(f.issues().some(issue => /option.*catalog_sku_ids/i.test(issue)));
  assert.ok(f.issues().some(issue => /option.*evidence_card_ids/i.test(issue)));
  const byKey = new Map(f.records.map(item => [item.key, item]));
  f.conversation.status = 'accepted';
  f.conversation.acceptance = { revision: 1, actor: { identity: 'local', name: 'Reviewer' }, acceptedAt: '2026-09-08', dependencyRevisions: dependencyRevisions(f.conversation, byKey) };
  byKey.get('catalog/1')!.revision++;
  refreshRecords(f.records);
  assert.equal(f.conversation.status, 'needs_rereview');
});

test('legacy six-message recommendation records remain readable without the new contract', () => {
  const messages = [user('A board.'), assistant('recommend', [], ['2']), user('More detail.'), assistant('recommend', [], ['2']), user('Thanks.'), assistant('no_match')];
  const f = fixture(messages);
  delete f.conversation.data.interaction_contract;
  assert.deepEqual(f.issues(), []);
  f.conversation.data.messages = messages.slice(0, 4);
  assert.ok(f.issues().some(issue => /three user\/assistant exchanges/i.test(issue)));
});
