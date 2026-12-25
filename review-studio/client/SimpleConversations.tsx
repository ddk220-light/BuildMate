import { useEffect, useState } from 'react';
import type { Data, Json, ReviewRecord, SaveRequest, Workspace } from '../shared/types';
import { api, arr, Field, obj, safeUrl, str } from './ui';
import './simple-review.css';

interface Props {
  workspace: Workspace;
  reviewer: string;
  refreshKey: number;
  onWorkspaceChange: (workspace: Workspace) => void;
  onStateChange: (state: { dirty: boolean; busy: boolean }) => void;
}

export function SimpleConversations({ workspace, reviewer, refreshKey, onWorkspaceChange, onStateChange }: Props) {
  const records = workspace.records.filter(r => r.kind === 'conversations' && r.data.conversation_set === 'customer_jobs_v2');
  const [persona, setPersona] = useState('all');
  const [selectedId, setSelectedId] = useState(records[0]?.id || '');
  const [draft, setDraft] = useState<Data | null>(null);
  const [feedback, setFeedback] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const record = records.find(r => r.id === selectedId) || records[0];
  const data = draft || record?.data;
  const dirty = Boolean((draft && JSON.stringify(draft) !== JSON.stringify(record?.data)) || feedback.trim());
  const available = records.filter(r => persona === 'all' || r.data.persona_id === persona);
  const groups = [...new Map(available.map(r => [str(r.data.conversation_group_id), r])).keys()];
  const groupIndex = record ? groups.indexOf(str(record.data.conversation_group_id)) : -1;
  const siblings = record ? records.filter(r => r.data.conversation_group_id === record.data.conversation_group_id) : [];
  const people = [...new Map(records.map(r => [str(r.data.persona_id), str(r.data.persona_name).split(' — ')[0]])).entries()];

  useEffect(() => { onStateChange({dirty, busy}); }, [dirty, busy, onStateChange]);
  useEffect(() => () => onStateChange({dirty:false, busy:false}), [onStateChange]);
  useEffect(() => { setDraft(null); setFeedback(''); setError(''); setNotice(''); }, [refreshKey]);

  const canLeave = () => !busy && (!dirty || window.confirm('Discard these unsaved edits?'));
  const select = (next?: ReviewRecord) => {
    if (!next || !canLeave()) return;
    setSelectedId(next.id); setDraft(null); setFeedback(''); setError(''); setNotice('');
  };
  const selectPersona = (id: string) => {
    if (!canLeave()) return;
    setPersona(id); setSelectedId(records.find(r => id === 'all' || r.data.persona_id === id)?.id || '');
    setDraft(null); setFeedback(''); setError(''); setNotice('');
  };
  const move = (offset: number) => select(available.find(r => r.data.conversation_group_id === groups[groupIndex + offset]));
  const save = async (decision: SaveRequest['decision']) => {
    if (!record || !data || busy) return;
    if (!reviewer.trim()) { setError('Enter your name above to save your review.'); return; }
    if (decision === 'request_changes' && !feedback.trim()) { setError('Add a short note about what needs changing.'); return; }
    setBusy(true); setError(''); setNotice('');
    try {
      const result = await api<Workspace>(`records/conversations/${encodeURIComponent(record.id)}`, {
        expectedVersion: workspace.version, expectedRevision:record.revision, data,
        reviewer, decision, ...(feedback.trim() ? {note:feedback} : {}),
      } satisfies SaveRequest);
      onWorkspaceChange(result); setDraft(null); setFeedback('');
      setNotice(decision === 'accept' ? 'Accepted.' : decision === 'request_changes' ? 'Feedback saved.' : 'Changes saved.');
    } catch (cause) { setError((cause as Error).message); }
    finally { setBusy(false); }
  };
  if (!record || !data) return <main className="simple-review"><h1>Conversations</h1><p>No conversations yet.</p></main>;
  const messages = arr(data.messages).map(obj);
  const editMessage = (index: number, content: string) => setDraft({...data, messages:messages.map((m,i) => i === index ? {...m, content} : m)});
  const editOption = (messageIndex: number, optionIndex: number, key: string, value: Json) => {
    const message = messages[messageIndex], reference = obj(message.reference);
    const options = arr(reference.options).map(obj).map((option,i) => i === optionIndex ? {...option, [key]:value} : option);
    setDraft({...data, messages:messages.map((m,i) => i === messageIndex ? {...m, reference:{...reference, options}} : m)});
  };
  const cardIds = new Set(messages.flatMap(m => arr(obj(m.reference).evidence_card_ids).map(str)));
  const sourceIds = new Set(workspace.records.filter(r => r.kind === 'research' && cardIds.has(r.id)).flatMap(r => arr(r.data.sources).map(s => str(obj(s).source_id))));
  const sources = [...new Map(workspace.records.filter(r => r.kind === 'sources' && sourceIds.has(r.id)).map(r => [str(r.data.url), r])).values()];
  const reviewed = record.status === 'accepted';
  const lastOptions = arr(obj(messages.at(-1)?.reference).options).map(obj);
  const snapshotDate = str(lastOptions[0]?.price_checked_on);

  return <main className="simple-review">
    <header className="simple-page-heading"><h1>Conversations</h1><nav className="simple-personas" aria-label="Filter by persona"><button className={persona === 'all' ? 'selected' : ''} onClick={() => selectPersona('all')}>All</button>{people.map(([id,name]) => <button key={id} className={persona === id ? 'selected' : ''} onClick={() => selectPersona(id)}>{name}</button>)}</nav></header>
    <div className="simple-example-nav"><button className="text-button" disabled={busy || groupIndex <= 0} onClick={() => move(-1)}>← Previous</button><span>{groupIndex + 1} of {groups.length}</span><button className="text-button" disabled={busy || groupIndex >= groups.length - 1} onClick={() => move(1)}>Next →</button></div>
    <article className="simple-conversation">
      <header className="simple-conversation-heading"><p><strong>{str(data.persona_name).split(' — ')[0]}</strong><span> · </span>{str(data.job_title)}</p>{!draft && <button className="button secondary" disabled={busy} onClick={() => { setDraft(structuredClone(data)); setNotice(''); }}>Edit</button>}</header>
      {error && <p className="simple-notice error" role="alert">{error}</p>}
      <fieldset disabled={busy} className="simple-messages">
        {messages.map((message,index) => {
          const options = arr(obj(message.reference).options).map(obj), isUser = message.role === 'user';
          return <div key={index}>
            {index === 2 && siblings.length > 1 && <nav className="simple-branches" aria-label="Example reply">{siblings.map(sibling => <button key={sibling.id} disabled={busy} className={sibling.id === record.id ? 'selected' : ''} onClick={() => select(sibling)}>{sibling.data.branch === 'skipped' ? 'Skipped' : 'Answered'}{sibling.status === 'accepted' ? ' ✓' : ''}</button>)}</nav>}
            <section className={`simple-message ${isUser ? 'from-user' : 'from-buildmate'}`}>
              <div className="simple-speaker">{isUser ? 'User' : 'BuildMate'}</div>
              {draft ? <Field label={isUser ? 'User message' : 'Answer'} value={str(message.content)} onChange={value => editMessage(index,value)} multiline rows={2} /> : <p className="simple-message-text">{str(message.content)}</p>}
              {options.length > 0 && <div className="simple-options" aria-label="Three options">{options.map((option, optionIndex) => <article className="simple-option" key={optionIndex}>
                <header><h2><span className="simple-option-label">{str(option.id)}.</span> {str(option.product_name)}</h2><strong className="simple-price">{typeof option.price_usd === 'number' ? '$' + option.price_usd.toFixed(2) : ''}</strong></header>
                {option.availability !== 'in_stock' && <span className="simple-stock">Out of stock in snapshot</span>}
                {draft ? <><Field label="Best for" value={str(option.best_for)} onChange={value => editOption(index,optionIndex,'best_for',value)} /><Field label="Why it fits" value={str(option.why_it_fits)} onChange={value => editOption(index,optionIndex,'why_it_fits',value)} multiline rows={3} /><Field label="Tradeoff" value={str(option.tradeoff)} onChange={value => editOption(index,optionIndex,'tradeoff',value)} multiline rows={3} />{option.condition && <Field label="Condition" value={str(option.condition)} onChange={value => editOption(index,optionIndex,'condition',value)} multiline rows={2} />}</> : <><h3>{str(option.best_for)}</h3><p>{str(option.why_it_fits)}</p><p className="simple-tradeoff"><strong>Tradeoff</strong> {str(option.tradeoff)}</p>{option.condition && <p className="simple-condition">{str(option.condition)}</p>}</>}
                {safeUrl(option.product_url) && <a href={safeUrl(option.product_url)} target="_blank" rel="noreferrer">View on Adafruit ↗</a>}
              </article>)}</div>}
            </section>
          </div>;
        })}
      </fieldset>
      <div className="simple-support"><span>{snapshotDate ? `Prices and stock: ${snapshotDate}` : ''}</span><details><summary>Sources</summary><ul>{sources.map(source => <li key={source.id}><a href={safeUrl(source.data.url)} target="_blank" rel="noreferrer">{str(source.data.title)} ↗</a></li>)}</ul></details></div>
      <details className="simple-feedback"><summary>Add feedback{record.notes.length ? ` · ${record.notes.length} saved` : ''}</summary>{record.notes.map(note => <p key={note.id} className="simple-saved-note">{note.text}</p>)}<Field label="What needs changing?" value={feedback} onChange={setFeedback} multiline rows={3} /><button className="button secondary" disabled={busy || !feedback.trim()} onClick={() => void save('request_changes')}>Save feedback</button></details>
      <footer className="simple-review-actions"><span role="status">{notice || (dirty ? 'Unsaved changes' : reviewed ? '✓ Accepted' : record.status === 'needs_changes' ? 'Changes requested' : '')}</span>{draft ? <><button className="text-button" disabled={busy} onClick={() => { if (canLeave()) setDraft(null); }}>Cancel</button><button className="button primary" disabled={busy} onClick={() => void save('save')}>Save changes</button></> : <button className="button primary" disabled={busy || (reviewed && !feedback.trim())} onClick={() => void save('accept')}>{busy ? 'Saving…' : reviewed ? 'Accepted ✓' : 'Accept'}</button>}</footer>
    </article>
  </main>;
}
