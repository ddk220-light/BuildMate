import { useEffect, useState } from 'react';
import type { Persona, PersonaData, PersonasWorkspace, PersonaSaveRequest } from '../shared/personas';
import { api, Field, Kicker } from './ui';
import './personas.css';

const blankPersona: PersonaData = {
  icon: '💡', name: '', role: '', background: '', interests: [], goal: '',
  constraints: '', interactionStyle: '', keepEngaged: '', exampleQuestion: '',
};
const icons = [
  ['🌱', 'plant'], ['🎓', 'student'], ['🛠️', 'tools'], ['💡', 'idea'],
  ['🎨', 'art'], ['🔬', 'science'], ['🏡', 'home'], ['🎮', 'game'],
];

interface Props {
  reviewer: string;
  refreshKey: number;
  onStateChange: (state: { dirty: boolean; busy: boolean }) => void;
}

function PersonaCard({ persona, edit }: { persona: Persona; edit: () => void }) {
  const p = persona.data;
  return <article className="persona-card" aria-label={`${p.name}, ${p.role}`}>
    <header className="persona-card-head">
      <span className="persona-icon" aria-hidden="true">{p.icon}</span>
      <div><p className="persona-role">{p.role}</p><h2>{p.name}</h2></div>
      <button type="button" className="text-button" aria-label={`Edit ${p.name}`} onClick={edit}>Edit ↗</button>
    </header>
    <p className="persona-background">{p.background || 'Add a little background to bring this person into focus.'}</p>
    {p.interests.length > 0 && <ul className="persona-interests" aria-label={`${p.name}'s interests`}>{p.interests.map((interest, index) => <li key={index}>{interest}</li>)}</ul>}
    <dl className="persona-details">
      <div><dt>What they want</dt><dd>{p.goal || 'Add their main goal.'}</dd></div>
      <div><dt>What shapes their choice</dt><dd>{p.constraints || 'Add the limits that matter.'}</dd></div>
      <div><dt>How they use BuildMate</dt><dd>{p.interactionStyle || 'Describe how they ask, compare and decide.'}</dd></div>
      <div><dt>What keeps them engaged</dt><dd>{p.keepEngaged || 'Describe what earns their trust or loses their attention.'}</dd></div>
    </dl>
    <div className="persona-question"><Kicker>They might ask</Kicker><blockquote>{p.exampleQuestion || 'Add a likely first question.'}</blockquote></div>
  </article>;
}

export function Personas({ reviewer, refreshKey, onStateChange }: Props) {
  const [workspace, setWorkspace] = useState<PersonasWorkspace | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<PersonaData>(blankPersona);
  const [interestText, setInterestText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const original = editing === 'new' ? blankPersona : workspace?.personas.find(p => p.id === editing)?.data;
  const current = { ...draft, interests: interestText.split(',').map(s => s.trim()).filter(Boolean) };
  const dirty = Boolean(editing && JSON.stringify(current) !== JSON.stringify(original));

  useEffect(() => {
    let active = true;
    setError('');
    void api<PersonasWorkspace>('personas').then(result => {
      if (!active) return;
      setWorkspace(result); setEditing(null); setMessage('');
    }).catch(cause => { if (active) setError((cause as Error).message); });
    return () => { active = false; };
  }, [refreshKey]);
  useEffect(() => { onStateChange({ dirty, busy }); }, [dirty, busy, onStateChange]);
  useEffect(() => () => onStateChange({ dirty: false, busy: false }), [onStateChange]);

  const edit = (persona?: Persona) => {
    const data = persona?.data || blankPersona;
    setDraft({ ...data }); setInterestText(data.interests.join(', '));
    setEditing(persona?.id || 'new'); setError(''); setMessage('');
  };
  const change = (key: keyof PersonaData, value: string) => setDraft(previous => ({ ...previous, [key]: value }));
  const cancel = () => { setEditing(null); setError(''); setMessage(''); };
  const save = async () => {
    if (!workspace || !editing || busy) return;
    if (!current.name.trim() || !current.role.trim()) { setError('Add a name and a short role, such as “Practical hobbyist”. The rest can stay a draft.'); return; }
    setBusy(true); setError('');
    try {
      const result = await api<PersonasWorkspace>(editing === 'new' ? 'personas' : `personas/${encodeURIComponent(editing)}`, {
        expectedVersion: workspace.version, reviewer,
        data: { ...current, name: current.name.trim(), role: current.role.trim() },
      } satisfies PersonaSaveRequest);
      setWorkspace(result); setEditing(null); setMessage(`${current.name.trim()} saved on this PC.`);
    } catch (cause) { setError((cause as Error).message); }
    finally { setBusy(false); }
  };

  if (!workspace) return <main className="personas-page"><h1>Personas</h1><p role={error ? 'alert' : 'status'}>{error || 'Opening your personas…'}</p></main>;
  return <main className="personas-page">
    <header className="personas-intro">
      <div><Kicker>People before conversations</Kicker><h1>{editing ? editing === 'new' ? 'Meet someone new.' : `A closer look at ${original?.name}.` : 'Who are we helping?'}</h1><p>{editing ? 'Keep it short. Include what changes how this person asks, compares and chooses.' : 'Three starting perspectives. Use their buying jobs to understand the progress they want to make.'}</p></div>
      {!editing && <button className="button primary" onClick={() => edit()}>+ Add persona</button>}
    </header>
    {!editing && <div className="persona-assumption"><span className="persona-draft-dot" />Draft personas · fictional profiles to refine together, based on our current assumptions.</div>}
    {(error || message) && <div className={`persona-notice ${error ? 'persona-error' : ''}`} role={error ? 'alert' : 'status'}>{error || message}</div>}
    {editing ? <form className="persona-form" onSubmit={event => { event.preventDefault(); void save(); }}>
      <fieldset disabled={busy}>
        <section className="persona-form-identity">
          <div className="persona-icon-editor"><span className="persona-icon persona-icon-large" aria-hidden="true">{draft.icon}</span><div><span className="persona-field-label">Choose an icon</span><div className="persona-icon-options" role="group" aria-label="Persona icon">{icons.map(([icon, label]) => <button type="button" key={icon} aria-label={`Use ${label} icon`} aria-pressed={draft.icon === icon} onClick={() => change('icon', icon)}>{icon}</button>)}</div></div></div>
          <div className="persona-identity-fields"><Field label="Name" value={draft.name} onChange={value => change('name', value)} placeholder="A memorable first name" /><Field label="Role" value={draft.role} onChange={value => change('role', value)} placeholder="For example, Practical hobbyist" /></div>
        </section>
        <section className="persona-form-section"><h2>A little about them</h2><div className="persona-form-grid"><Field label="Background" value={draft.background} onChange={value => change('background', value)} multiline rows={4} placeholder="What do they already know? Why do they build?" /><Field label="Interests" value={interestText} onChange={setInterestText} placeholder="Plant care, home projects, playful objects" hint="Separate interests with commas." /></div></section>
        <section className="persona-form-section"><h2>What brings them here</h2><div className="persona-form-grid"><Field label="Main goal" value={draft.goal} onChange={value => change('goal', value)} multiline rows={3} placeholder="What would a useful visit help them do?" /><Field label="Practical constraints" value={draft.constraints} onChange={value => change('constraints', value)} multiline rows={3} placeholder="Budget, time, experience or existing equipment" /></div></section>
        <section className="persona-form-section"><h2>How the experience should feel</h2><div className="persona-form-grid"><Field label="How they use BuildMate" value={draft.interactionStyle} onChange={value => change('interactionStyle', value)} multiline rows={4} placeholder="How do they ask, compare options and add context?" /><Field label="What keeps them engaged" value={draft.keepEngaged} onChange={value => change('keepEngaged', value)} multiline rows={4} placeholder="What earns trust? What makes them lose interest?" /></div><Field label="A likely first question" value={draft.exampleQuestion} onChange={value => change('exampleQuestion', value)} multiline rows={2} placeholder="Write it in their own words." /></section>
      </fieldset>
      <footer className="persona-form-actions"><button type="button" className="text-button" disabled={busy} onClick={cancel}>{dirty ? 'Discard edits' : 'Back to personas'}</button><span>{dirty ? 'Unsaved changes' : 'Ready to edit'}</span><button type="submit" className="button primary" disabled={busy}>{busy ? 'Saving…' : 'Save persona'}</button></footer>
    </form> : <>
      <div className="persona-grid">{workspace.personas.map(persona => <PersonaCard key={persona.id} persona={persona} edit={() => edit(persona)} />)}</div>
      <footer className="personas-next"><div><Kicker>Jobs to Be Done</Kicker><p>Review three customer jobs for each person: their desired outcomes, current tools and the research behind each priority. Use the conversations to explore concrete examples.</p></div><details><summary>What informed these profiles?</summary><p>These are starting assumptions, not customer interview findings.</p><ul>{workspace.researchBasis.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></li>)}</ul></details></footer>
    </>}
  </main>;
}
