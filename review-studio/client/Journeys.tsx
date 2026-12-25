import { useEffect, useState } from 'react';
import type { Journey, JourneyData, JourneySaveRequest, JourneysWorkspace } from '../shared/journeys';
import type { Persona, PersonasWorkspace } from '../shared/personas';
import { api, Field, Kicker } from './ui';
import './journeys.css';

interface Props {
  reviewer: string;
  refreshKey: number;
  onStateChange: (state: { dirty: boolean; busy: boolean }) => void;
}
type EditMode = 'details' | 'tutorial' | null;

export function Journeys({ reviewer, refreshKey, onStateChange }: Props) {
  const [workspace, setWorkspace] = useState<JourneysWorkspace | null>(null);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [selectedId, setSelectedId] = useState('idea-to-shortlist');
  const [editing, setEditing] = useState<EditMode>(null);
  const [draft, setDraft] = useState<JourneyData | null>(null);
  const [criteriaText, setCriteriaText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const selected = workspace?.journeys.find(item => item.id === selectedId);
  const current = draft ? { ...draft, comparisonCriteria: criteriaText.split('\n').map(line => line.trim()).filter(Boolean) } : null;
  const dirty = Boolean(editing && current && JSON.stringify(current) !== JSON.stringify(selected?.data));

  useEffect(() => {
    let active = true;
    setError('');
    void Promise.all([api<JourneysWorkspace>('journeys'), api<PersonasWorkspace>('personas')]).then(([journeys, people]) => {
      if (!active) return;
      setWorkspace(journeys); setPersonas(people.personas);
      setSelectedId(id => journeys.journeys.some(journey => journey.id === id) ? id : journeys.journeys[0]?.id || '');
      setEditing(null); setDraft(null); setMessage('');
    }).catch(cause => { if (active) setError((cause as Error).message); });
    return () => { active = false; };
  }, [refreshKey]);
  useEffect(() => { onStateChange({ dirty, busy }); }, [dirty, busy, onStateChange]);
  useEffect(() => () => onStateChange({ dirty: false, busy: false }), [onStateChange]);

  const select = (journey: Journey) => {
    if (editing || busy) return;
    setSelectedId(journey.id); setError(''); setMessage('');
  };
  const edit = (mode: Exclude<EditMode, null>) => {
    if (!selected) return;
    setDraft({ ...selected.data, personaIds: [...selected.data.personaIds] });
    setCriteriaText(selected.data.comparisonCriteria.join('\n'));
    setEditing(mode); setError(''); setMessage('');
  };
  const change = (key: keyof JourneyData, value: string) => setDraft(previous => previous ? { ...previous, [key]: value } : previous);
  const togglePersona = (id: string) => setDraft(previous => previous ? {
    ...previous, personaIds: previous.personaIds.includes(id) ? previous.personaIds.filter(value => value !== id) : [...previous.personaIds, id],
  } : previous);
  const cancel = () => { setEditing(null); setDraft(null); setError(''); };
  const save = async () => {
    if (!workspace || !selected || !current || busy) return;
    if (!current.title.trim()) { setError('Add a short journey name before saving.'); return; }
    setBusy(true); setError(''); setMessage('');
    try {
      const result = await api<JourneysWorkspace>(`journeys/${encodeURIComponent(selected.id)}`, {
        expectedVersion: workspace.version, reviewer, data: current,
      } satisfies JourneySaveRequest);
      setWorkspace(result); setEditing(null); setDraft(null);
      setMessage(editing === 'tutorial' ? 'Tutorial example saved on this PC.' : 'Journey details saved on this PC.');
    } catch (cause) { setError((cause as Error).message); }
    finally { setBusy(false); }
  };

  if (!workspace || !selected) return <main className="journeys-page"><h1>Journeys</h1><p role={error ? 'alert' : 'status'}>{error || 'Opening the agreed journeys…'}</p></main>;
  const journey = selected.data;
  const selectedIndex = workspace.journeys.indexOf(selected);
  return <main className="journeys-page">
    <header className="journeys-intro">
      <div><Kicker>From people to choices</Kicker><h1>Three ways to reach a choice.</h1><p>Our agreed starting journeys for choosing one Raspberry Pi or Pico from Adafruit.</p></div>
      <span className="journey-agreed"><span aria-hidden="true">✓</span> Agreed starting set</span>
    </header>
    <div className="journey-contract" aria-label="Shared choice flow"><span>One optional question</span><b aria-hidden="true">→</b><span>Three explained options</span><b aria-hidden="true">→</b><span>Pick or add context</span></div>
    <nav className="journey-picker" aria-label="Choose a journey">
      {workspace.journeys.map((item, index) => <button type="button" key={item.id} className={selectedId === item.id ? 'selected' : ''} aria-current={selectedId === item.id ? 'true' : undefined} aria-label={`View ${item.data.title}`} disabled={Boolean(editing) || busy} onClick={() => select(item)}>
        <span className="journey-number">0{index + 1}</span><div><strong>{item.data.title}</strong><p>{item.data.summary}</p></div><span className="journey-picker-arrow" aria-hidden="true">↗</span>
      </button>)}
    </nav>
    {(error || message) && <div className={`journey-notice ${error ? 'journey-error' : ''}`} role={error ? 'alert' : 'status'}>{error || message}</div>}
    {editing && draft ? <form className="journey-form" onSubmit={event => { event.preventDefault(); void save(); }}>
      <header><Kicker>{editing === 'tutorial' ? 'Example input' : `Journey 0${selectedIndex + 1}`}</Kicker><h2>{editing === 'tutorial' ? 'Paste a tutorial to work from.' : 'Refine this journey.'}</h2><p>{editing === 'tutorial' ? 'Save the relevant tutorial text as an example for developing conversations. Automatic board suggestions come in the advisor step.' : 'The three journeys are agreed. Keep their details useful, concrete and easy to discuss.'}</p></header>
      <fieldset disabled={busy}>
        {editing === 'tutorial' ? <Field label="Tutorial text" value={draft.tutorialText} onChange={value => change('tutorialText', value)} multiline rows={14} placeholder="Paste the tutorial's intended result, board and parts section, software requirements, and relevant steps…" hint="Text only for this first version. Links are not fetched. Saving records an example; it does not generate recommendations." /> : <>
          <div className="journey-form-grid"><Field label="Journey name" value={draft.title} onChange={value => change('title', value)} /><Field label="Short description" value={draft.summary} onChange={value => change('summary', value)} /></div>
          <div className="journey-persona-editor"><span className="journey-label">Who might take this journey?</span><div>{personas.map(persona => <label key={persona.id}><input type="checkbox" checked={draft.personaIds.includes(persona.id)} onChange={() => togglePersona(persona.id)} /><span>{persona.data.icon} {persona.data.name}</span></label>)}</div></div>
          <h3>1. What brings them here</h3>
          <div className="journey-form-grid"><Field label="Starting point" value={draft.startingPoint} onChange={value => change('startingPoint', value)} multiline rows={4} /><Field label="Example request" value={draft.exampleRequest} onChange={value => change('exampleRequest', value)} multiline rows={4} /></div>
          <Field label="What the visitor can provide" value={draft.inputGuidance} onChange={value => change('inputGuidance', value)} multiline rows={3} />
          <h3>2. What the comparison should resolve</h3>
          <Field label="Decision to help with" value={draft.decision} onChange={value => change('decision', value)} multiline rows={3} />
          <Field label="Example optional question" value={draft.optionalQuestion} onChange={value => change('optionalQuestion', value)} multiline rows={2} hint="Ask at most one question; the visitor can skip it. This is an example, not a mandatory question." />
          <Field label="What each option should explain" value={criteriaText} onChange={setCriteriaText} multiline rows={7} hint="One comparison criterion per line." />
          <h3>3. How they reach a choice</h3>
          <div className="journey-form-grid"><Field label="A successful outcome" value={draft.successCriteria} onChange={value => change('successCriteria', value)} multiline rows={4} /><Field label="Example added context" value={draft.refinementExample} onChange={value => change('refinementExample', value)} multiline rows={4} /></div>
        </>}
      </fieldset>
      <footer className="journey-form-actions"><button type="button" className="text-button" disabled={busy} onClick={cancel}>{dirty ? 'Discard edits' : 'Back to journey'}</button><span>{dirty ? 'Unsaved changes' : 'Ready to edit'}</span><button type="submit" className="button primary" disabled={busy}>{busy ? 'Saving…' : editing === 'tutorial' ? 'Save tutorial example' : 'Save journey'}</button></footer>
    </form> : <article className="journey-detail">
      <header className="journey-detail-header"><div><span className="journey-label">Journey 0{selectedIndex + 1}</span><h2><span aria-hidden="true">{selected.icon}</span> {journey.title}</h2><div className="journey-people" aria-label="Relevant personas">{journey.personaIds.map(id => { const persona = personas.find(person => person.id === id); return persona ? <span key={id}>{persona.data.icon} {persona.data.name}<small>{persona.data.role}</small></span> : null; })}</div></div><button type="button" className="button" onClick={() => edit('details')}>Edit journey ↗</button></header>
      <div className="journey-stages">
        <section className="journey-stage"><div className="journey-stage-number" aria-hidden="true">1</div><div><Kicker>Arrive</Kicker><h3>What brings them here</h3><p>{journey.startingPoint}</p><blockquote>{journey.exampleRequest}</blockquote><div className="journey-input-note"><strong>{selected.inputKind === 'tutorial_text' ? 'Input: pasted tutorial text' : 'What they can share'}</strong><p>{journey.inputGuidance}</p></div></div></section>
        <section className="journey-stage"><div className="journey-stage-number" aria-hidden="true">2</div><div><Kicker>Compare</Kicker><h3>What BuildMate helps resolve</h3><p>{journey.decision}</p><div className="journey-question"><span className="journey-label">One optional question · example</span><p>{journey.optionalQuestion || 'Go directly to the options when the request gives enough context.'}</p><small>The visitor can skip this. Use the context already provided and make assumptions visible.</small></div><h4>Each of the three options should explain</h4><ul className="journey-criteria">{journey.comparisonCriteria.map((criterion, index) => <li key={index}>{criterion}</li>)}</ul></div></section>
        <section className="journey-stage"><div className="journey-stage-number" aria-hidden="true">3</div><div><Kicker>Choose or refine</Kicker><h3>What a useful finish looks like</h3><p>{journey.successCriteria}</p><div className="journey-refinement"><span className="journey-label">They might add</span><blockquote>{journey.refinementExample}</blockquote><span className="journey-return">↳ Use the new context to revise the three choices.</span></div></div></section>
      </div>
      {selected.inputKind === 'tutorial_text' && <section className="journey-tutorial"><div className="journey-tutorial-header"><div><Kicker>Try the input</Kicker><h3>A tutorial to work from</h3><p>Save an example now so we can develop a realistic conversation around it.</p></div><button type="button" className="button primary" onClick={() => edit('tutorial')}>Paste tutorial text</button></div>{journey.tutorialText ? <details><summary>Read saved tutorial example</summary><pre>{journey.tutorialText}</pre></details> : <p className="muted">No tutorial example saved yet.</p>}<p className="journey-tutorial-caption">This saves example text for conversation design. Automatic board suggestions and tutorial links are later steps.</p></section>}
      <footer className="journey-detail-footer"><p><strong>One board choice.</strong> Mention other parts when they affect compatibility or setup; keep the comparison focused on the board.</p><details><summary>Research behind these journeys</summary><ul>{workspace.researchBasis.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a></li>)}</ul></details></footer>
    </article>}
    <p className="journey-next-step">Next: build conversations around these agreed journeys and the personas who take them.</p>
  </main>;
}

