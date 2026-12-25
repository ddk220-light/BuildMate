import { useEffect, useState } from 'react';
import type { BuyingJob, CurrentTool, JobData, JobSaveRequest, JobsWorkspace } from '../shared/jobs';
import type { Persona, PersonasWorkspace } from '../shared/personas';
import { api, Field, safeUrl } from './ui';
import './jobs.css';
import './simple-review.css';

interface Props { reviewer: string; refreshKey: number; onStateChange: (state: { dirty: boolean; busy: boolean }) => void }

export function Jobs({ reviewer, refreshKey, onStateChange }: Props) {
  const [workspace, setWorkspace] = useState<JobsWorkspace | null>(null);
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [selectedId, setSelectedId] = useState('robin-automate-routines');
  const [draft, setDraft] = useState<JobData | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const selected = workspace?.jobs.find(job => job.id === selectedId);
  const persona = personas.find(person => person.id === selected?.personaId);
  const dirty = Boolean(draft && JSON.stringify(draft) !== JSON.stringify(selected?.data));

  useEffect(() => {
    let active = true;
    setError('');
    void Promise.all([api<JobsWorkspace>('jobs'), api<PersonasWorkspace>('personas')]).then(([jobs, people]) => {
      if (!active) return;
      setWorkspace(jobs); setPersonas(people.personas); setDraft(null); setMessage('');
      setSelectedId(id => jobs.jobs.some(job => job.id === id) ? id : jobs.jobs[0]?.id || '');
    }).catch(cause => { if (active) setError((cause as Error).message); });
    return () => { active = false; };
  }, [refreshKey]);
  useEffect(() => { onStateChange({ dirty, busy }); }, [dirty, busy, onStateChange]);
  useEffect(() => () => onStateChange({ dirty: false, busy: false }), [onStateChange]);

  const select = (job?: BuyingJob) => { if (!job || draft || busy) return; setSelectedId(job.id); setError(''); setMessage(''); };
  const change = (key: Exclude<keyof JobData, 'currentTools'>, value: string) => setDraft(previous => previous ? { ...previous, [key]: value } : previous);
  const changeTool = (index: number, key: keyof CurrentTool, value: string) => setDraft(previous => previous ? {
    ...previous, currentTools: previous.currentTools.map((tool, i) => i === index ? { ...tool, [key]: value } : tool),
  } : previous);
  const save = async () => {
    if (!workspace || !selected || !draft || busy) return;
    if (!draft.title.trim()) { setError('Add a short job name before saving.'); return; }
    setBusy(true); setError(''); setMessage('');
    try {
      const result = await api<JobsWorkspace>(`jobs/${encodeURIComponent(selected.id)}`, {
        expectedVersion: workspace.version, reviewer, data: draft,
      } satisfies JobSaveRequest);
      setWorkspace(result); setDraft(null); setMessage('Job saved on this PC.');
    } catch (cause) { setError((cause as Error).message); }
    finally { setBusy(false); }
  };

  if (!workspace || !selected) return <main className="jobs-page"><h1>Jobs to Be Done</h1><p role={error ? 'alert' : 'status'}>{error || 'Opening the customer jobs…'}</p></main>;
  const job = selected.data;
  const personaJobs = workspace.jobs.filter(item => item.personaId === selected.personaId);
  return <main className="simple-jobs">
    <header className="simple-page-heading"><h1>Jobs to Be Done</h1><nav className="simple-personas" aria-label="Choose a persona's jobs">{personas.filter(person => workspace.jobs.some(item => item.personaId === person.id)).map(person => <button key={person.id} disabled={Boolean(draft) || busy} className={person.id === selected.personaId ? 'selected' : ''} onClick={() => select(workspace.jobs.find(item => item.personaId === person.id))}>{person.data.icon} {person.data.name}</button>)}</nav></header>
    {error && <p className="simple-notice error" role="alert">{error}</p>}{message && <p className="simple-notice" role="status">{message}</p>}
    <div className="simple-jobs-layout"><nav className="simple-job-list" aria-label="Choose a job">{personaJobs.map(item => <button key={item.id} disabled={Boolean(draft) || busy} className={item.id === selected.id ? 'selected' : ''} aria-current={item.id === selected.id ? 'true' : undefined} onClick={() => select(item)}>{item.data.title}</button>)}</nav>
      {draft ? <form className="simple-job-card" onSubmit={event => { event.preventDefault(); void save(); }}><h2>Edit job</h2><fieldset disabled={busy}>
        <Field label="Job" value={draft.title} onChange={value => change('title',value)} />
        <Field label="When" value={draft.situation} onChange={value => change('situation',value)} multiline rows={2} />
        <Field label="I want to" value={draft.motivation} onChange={value => change('motivation',value)} multiline rows={2} />
        <Field label="Success looks like" value={draft.outcome} onChange={value => change('outcome',value)} multiline rows={2} />
        <details className="simple-job-notes"><summary>Edit current tools</summary>{draft.currentTools.map((tool,index) => <div className="simple-tool-edit" key={index}><Field label="Tool" value={tool.name} onChange={value => changeTool(index,'name',value)} /><Field label="Link" value={tool.url} onChange={value => changeTool(index,'url',value)} /><Field label="How they use it" value={tool.usage} onChange={value => changeTool(index,'usage',value)} multiline rows={2} /><Field label="What is difficult" value={tool.friction} onChange={value => changeTool(index,'friction',value)} multiline rows={2} /><button type="button" className="text-button" onClick={() => setDraft(previous => previous ? {...previous,currentTools:previous.currentTools.filter((_,i) => i !== index)} : previous)}>Remove tool</button></div>)}<button type="button" className="text-button" onClick={() => setDraft(previous => previous ? {...previous,currentTools:[...previous.currentTools,{name:'',url:'',usage:'',friction:''}]} : previous)}>Add tool</button></details>
        <details className="simple-job-notes"><summary>Edit research notes</summary><Field label="Notes" value={draft.notes} onChange={value => change('notes',value)} multiline rows={4} /><Field label="Board decision" value={draft.purchaseOutcome} onChange={value => change('purchaseOutcome',value)} multiline rows={2} /></details>
      </fieldset><footer className="simple-review-actions"><button type="button" className="text-button" disabled={busy} onClick={() => { setDraft(null); setError(''); }}>Cancel</button><button className="button primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></footer></form> :
      <article className="simple-job-card"><header><h2>{job.title}</h2><button className="button secondary" onClick={() => { setDraft(structuredClone(job)); setMessage(''); }}>Edit</button></header>
        <dl className="simple-job-goal"><dt>When</dt><dd>{job.situation}</dd><dt>Success looks like</dt><dd>{job.outcome}</dd></dl>
        <section className="simple-job-tools"><h3>Tools used today</h3><ul>{job.currentTools.map((tool,index) => <li key={index}>{safeUrl(tool.url) ? <a href={safeUrl(tool.url)} target="_blank" rel="noreferrer">{tool.name} ↗</a> : tool.name}</li>)}</ul></section>
        <details className="simple-job-notes"><summary>Research and notes</summary><p>{job.notes}</p>{job.currentTools.map((tool,index) => <p key={index}><strong>{tool.name}:</strong> {tool.usage} {tool.friction}</p>)}<p>{job.purchaseOutcome}</p><ul>{selected.evidenceIds.map(id => { const source=workspace.sources.find(s => s.id === id); return source ? <li key={id}><a href={safeUrl(source.url)} target="_blank" rel="noreferrer">{source.title} ↗</a><p>{source.finding}</p><small>{source.limit}</small></li> : null; })}</ul></details>
      </article>}
    </div>
  </main>;
}
