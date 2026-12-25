import type { Counts, Data, Kind, ReviewRecord, Summary } from '../shared/types.ts';

export const kinds: Kind[] = ['catalog', 'research', 'sources', 'conversations'];
export const object = (value: unknown): Data => value && typeof value === 'object' && !Array.isArray(value) ? value as Data : {};
export const objects = (value: unknown): Data[] => Array.isArray(value) ? value.map(object) : [];
export const strings = (value: unknown): string[] => Array.isArray(value) ? value.map(String) : [];
export const clone = <T>(value: T): T => structuredClone(value);
export const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

export function changedFields(before: Data, after: Data, prefix = ''): string[] {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])].flatMap(key => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (same(before[key], after[key])) return [];
    if (before[key] && after[key] && typeof before[key] === 'object' && typeof after[key] === 'object' && !Array.isArray(before[key]) && !Array.isArray(after[key])) return changedFields(object(before[key]), object(after[key]), path);
    return [path];
  });
}

export function titleFor(kind: Kind, data: Data, id: string) {
  return String(kind === 'catalog' ? object(data.offer).name || id : data.title || id);
}

export function directDependencies(record: ReviewRecord): string[] {
  const { kind, data } = record;
  let result: string[] = [];
  if (kind === 'catalog') result = strings(object(data.mapping).manufacturer_source_ids).map(id => `sources/${id}`);
  if (kind === 'research') result = objects(data.sources).map(source => `sources/${source.source_id}`);
  if (kind === 'conversations') result = objects(data.messages).flatMap(message => {
    const ref = object(message.reference);
    return [...strings(ref.evidence_card_ids).map(id => `research/${id}`), ...strings(ref.catalog_sku_ids).map(id => `catalog/${id}`), ...objects(ref.options).flatMap(option => [...strings(option.evidence_card_ids).map(id => `research/${id}`), ...(option.sku_id ? [`catalog/${option.sku_id}`] : [])])];
  });
  return [...new Set(result)];
}

export function dependencyKeys(record: ReviewRecord, byKey: Map<string, ReviewRecord>): string[] {
  const visited = new Set<string>();
  const walk = (item: ReviewRecord) => {
    for (const key of item.dependencies) {
      if (visited.has(key)) continue;
      visited.add(key);
      const dep = byKey.get(key);
      if (dep) walk(dep);
    }
  };
  walk(record);
  return [...visited].sort();
}

export function dependencyRevisions(record: ReviewRecord, byKey: Map<string, ReviewRecord>): Record<string, number> {
  return Object.fromEntries(dependencyKeys(record, byKey).map(key => [key, byKey.get(key)?.revision ?? 0]));
}

function referenceIssues(record: ReviewRecord, byKey: Map<string, ReviewRecord>): string[] {
  const issues = record.dependencies.filter(key => !byKey.has(key)).map(key => `Missing reference: ${key}`);
  if (record.kind !== 'conversations') return issues;
  const messages = objects(record.data.messages);
  const optionsOnly = record.data.interaction_contract === 'three_options_v2';
  const choiceFlow = optionsOnly || record.data.interaction_contract === 'three_options_v1';
  if (optionsOnly) {
    if (![2, 4].includes(messages.length) || object(messages.at(-1)?.reference).action !== 'offer_options' || messages.some(m => m.selection != null || object(m.reference).action === 'confirm_selection')) issues.push('End with three options: use the opener and answer, with at most one optional clarification exchange.');
    if (messages.length === 4 && object(messages[1].reference).action !== 'clarify') issues.push('The extra exchange must be the optional clarification.');
  } else if (choiceFlow ? ![4, 6, 8].includes(messages.length) : messages.length !== 6) issues.push(choiceFlow ? 'Use 4, 6 or 8 alternating user/assistant messages, ending at the pick or a revised option set.' : 'Keep the existing three user/assistant exchanges.');
  messages.forEach((message, index) => {
    if (message.role !== (index % 2 ? 'assistant' : 'user') || !String(message.content || '').trim()) issues.push(`Turn ${index + 1}: a non-empty ${index % 2 ? 'assistant' : 'user'} message is required.`);
    if (message.role !== 'assistant' || choiceFlow) return;
    const ref = object(message.reference);
    if (!['clarify', 'recommend', 'no_match'].includes(String(ref.action))) issues.push(`Turn ${index + 1}: choose a valid intended action.`);
    for (const id of strings(ref.selected_sku_ids)) {
      if (!strings(ref.catalog_sku_ids).includes(id)) issues.push(`Turn ${index + 1}: selected SKU ${id} is not referenced in catalog_sku_ids.`);
      const offer = byKey.get(`catalog/${id}`);
      if (!offer) issues.push(`Turn ${index + 1}: selected SKU ${id} does not exist.`);
      const identity = String(object(offer?.data.mapping).identity_status || 'unresolved');
      if (!offer || /tentative|unresolved|pending|unknown/i.test(identity)) issues.push(`Turn ${index + 1}: selected SKU ${id} has unresolved exact identity.`);
      if (ref.action !== 'recommend') issues.push(`Turn ${index + 1}: a selected SKU requires the recommend action.`);
    }
  });
  if (choiceFlow) issues.push(...choiceIssues(messages, byKey));
  return issues;
}

function choiceIssues(messages: Data[], byKey: Map<string, ReviewRecord>): string[] {
  const issues: string[] = [];
  let latestOptions: Data[] = [];
  messages.forEach((message, index) => {
    const turn = `Turn ${index + 1}`;
    if (message.role === 'user') {
      if (message.selection == null) return;
      const selection = object(message.selection);
      if (!latestOptions.some(option => option.id === selection.option_id && option.sku_id === selection.sku_id)) issues.push(`${turn}: the user selection must match an option ID and SKU in the latest displayed option set.`);
      if (object(messages[index + 1]?.reference).action !== 'confirm_selection') issues.push(`${turn}: confirm_selection must follow an explicit user selection.`);
      return;
    }
    if (message.role !== 'assistant') return;
    const ref = object(message.reference), options = objects(ref.options), selected = strings(ref.selected_sku_ids);
    if (!['clarify', 'offer_options', 'confirm_selection'].includes(String(ref.action))) issues.push(`${turn}: choose clarify, offer_options or confirm_selection for this contract.`);
    for (const field of ['options', 'evidence_card_ids', 'catalog_sku_ids', 'selected_sku_ids', 'must_cover', 'must_avoid']) {
      if (!Array.isArray(ref[field])) issues.push(`${turn}: ${field} must be an array.`);
    }
    if (ref.action === 'clarify' && index !== 1) issues.push(`${turn}: clarify is allowed only once, in the first assistant message.`);
    if (ref.action !== 'confirm_selection' && selected.length) issues.push(`${turn}: only confirm_selection may populate selected_sku_ids.`);
    if (ref.action !== 'offer_options' && options.length) issues.push(`${turn}: only offer_options may contain option cards.`);
    if (ref.action === 'offer_options') {
      if (options.length !== 3 || new Set(options.map(option => option.sku_id)).size !== 3) issues.push(`${turn}: offer exactly three distinct catalog SKUs.`);
      if (options.map(option => option.id).sort().join(',') !== 'A,B,C') issues.push(`${turn}: use option IDs A, B and C exactly once.`);
      for (const option of options) {
        const label = `${turn}, option ${option.id || '?'}`, sku = String(option.sku_id || '');
        const catalog = byKey.get(`catalog/${sku}`);
        if (!catalog) issues.push(`${label}: SKU ${sku || '(empty)'} does not exist.`);
        else if (/tentative|unresolved|pending|unknown/i.test(String(object(catalog.data.mapping).identity_status || 'unresolved'))) issues.push(`${label}: SKU ${sku} has unresolved exact identity.`);
        if (!strings(ref.catalog_sku_ids).includes(sku)) issues.push(`${label}: SKU ${sku} must be included in catalog_sku_ids.`);
        for (const id of strings(option.evidence_card_ids)) {
          if (!strings(ref.evidence_card_ids).includes(id)) issues.push(`${label}: evidence ${id} must be included in evidence_card_ids.`);
        }
        for (const field of ['product_name', 'best_for', 'key_spec', 'why_it_fits', 'tradeoff', 'price_checked_on', 'availability']) {
          if (!String(option[field] || '').trim()) issues.push(`${label}: ${field} is required.`);
        }
        if (typeof option.price_usd !== 'number') issues.push(`${label}: record a numeric snapshot price_usd.`);
        if (!strings(option.growth_examples).length) issues.push(`${label}: include realistic growth_examples.`);
        if (!strings(option.evidence_card_ids).length) issues.push(`${label}: include supporting evidence_card_ids.`);
        if (!['fit', 'conditional'].includes(String(option.fit_status))) issues.push(`${label}: fit_status must be fit or conditional.`);
        if (option.fit_status === 'conditional' && !String(option.condition || '').trim()) issues.push(`${label}: a conditional option needs an explicit condition.`);
      }
      latestOptions = options;
    }
    if (ref.action === 'confirm_selection') {
      const previous = messages[index - 1], selection = object(previous?.selection);
      if (previous?.role !== 'user' || !latestOptions.some(option => option.id === selection.option_id && option.sku_id === selection.sku_id)) issues.push(`${turn}: confirmation requires an explicit user selection from the latest displayed option set.`);
      if (selected.length !== 1 || selected[0] !== selection.sku_id) issues.push(`${turn}: selected_sku_ids must exactly match the explicit user selection.`);
      for (const sku of selected) {
        if (!strings(ref.catalog_sku_ids).includes(sku)) issues.push(`${turn}: selected SKU ${sku} is not referenced in catalog_sku_ids.`);
      }
      if (index !== messages.length - 1) issues.push(`${turn}: confirm_selection must end the conversation.`);
    }
  });
  return issues;
}

export function refreshRecords(records: ReviewRecord[]): Summary {
  const byKey = new Map(records.map(record => [record.key, record]));
  for (const record of records) {
    record.title = titleFor(record.kind, record.data, record.id);
    record.dependencies = directDependencies(record);
    record.ready = false;
  }
  for (const record of records) {
    const accepted = record.acceptance;
    if (record.status === 'accepted' && (!accepted || accepted.actor.identity === 'agent' || accepted.revision !== record.revision || !same(accepted.dependencyRevisions, dependencyRevisions(record, byKey)))) record.status = 'needs_rereview';
    record.issues = referenceIssues(record, byKey);
    for (const note of record.notes.filter(note => note.blocking && !note.resolved)) record.issues.push(`Open change request: ${note.text}`);
    if (record.kind === 'sources' && record.data.capture_status === 'pending') record.issues.push('Capture/research pending for this source URL.');
  }
  for (const record of records) {
    for (const key of dependencyKeys(record, byKey)) {
      const dep = byKey.get(key);
      if (!dep) {
        if (!record.issues.includes(`Missing reference: ${key}`)) record.issues.push(`Missing reference: ${key}`);
      } else if (dep.status !== 'accepted') record.issues.push(`${key} needs review (${dep.status.replaceAll('_', ' ')}).`);
      else if (dep.issues.some(issue => !issue.includes('needs review ('))) record.issues.push(`${key} has unresolved review issues.`);
    }
    record.ready = record.status === 'accepted' && record.issues.length === 0;
  }
  const counts = Object.fromEntries(kinds.map(kind => [kind, { total: 0, pending: 0, needs_changes: 0, accepted: 0, excluded: 0, needs_rereview: 0 }])) as Record<Kind, Counts>;
  for (const record of records) { counts[record.kind].total++; counts[record.kind][record.status]++; }
  const conversations = records.filter(record => record.kind === 'conversations' && record.status !== 'excluded');
  return {
    counts, trainingReady: false,
    readyConversationIds: conversations.filter(record => record.ready).map(record => record.id),
    blockers: conversations.flatMap(record => [...(record.status === 'accepted' ? [] : [`Conversation ${record.status.replaceAll('_', ' ')}`]), ...record.issues].map(reason => ({ key: record.key, reason }))),
  };
}

export function subsetBlockers(records: ReviewRecord[], conversationIds: string[]): { key: string; reason: string }[] {
  refreshRecords(records);
  const byKey = new Map(records.map(record => [record.key, record]));
  if (!conversationIds.length) return [{ key: 'conversations', reason: 'No conversations included in this submission.' }];
  return conversationIds.flatMap(id => {
    const record = byKey.get(`conversations/${id}`);
    if (!record) return [{ key: `conversations/${id}`, reason: 'Conversation does not exist.' }];
    return [...(record.status === 'accepted' ? [] : [`Conversation ${record.status.replaceAll('_', ' ')}`]), ...record.issues].map(reason => ({ key: record.key, reason }));
  });
}
