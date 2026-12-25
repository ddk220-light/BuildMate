from pathlib import Path
root=Path(__file__).resolve().parent
app=root/'client/App.tsx'
text=app.read_text(encoding='utf-8')
pairs=[
 ("import { Jobs } from './Jobs';", "import { Jobs } from './Jobs';\nimport { SimpleConversations } from './SimpleConversations';"),
 ("const [view, setView] = useState<View>('overview');", "const [view, setView] = useState<View>('conversations');\n  const [conversationState, setConversationState] = useState({ dirty: false, busy: false });\n  const [conversationRefresh, setConversationRefresh] = useState(0);"),
 ("const designView = view === 'personas' || view === 'jobs';", "const designView = view === 'personas' || view === 'jobs' || view === 'conversations';"),
 ("const dirty = view === 'personas' ?", "const dirty = view === 'conversations' ? conversationState.dirty : view === 'personas' ?"),
 ("const canLeave = () => !busy &&", "const canLeave = () => !busy && !conversationState.busy &&"),
 ("if (explicit && !canLeave()) return;", "if (explicit && !canLeave()) return; if (explicit && view === 'conversations') setConversationRefresh(value => value + 1);"),
 ("{view === 'jobs' ? <Jobs", "{view === 'conversations' ? <SimpleConversations workspace={workspace} reviewer={actor} refreshKey={conversationRefresh} onWorkspaceChange={setWorkspace} onStateChange={setConversationState} /> : view === 'jobs' ? <Jobs"),
]
for a,b in pairs:
 assert a in text,a
 text=text.replace(a,b)
start=text.index('  return <div className="studio-shell">')
end=text.index('    {(error || message)',start)
text=text[:start]+'''  return <div className={`studio-shell ${view === 'conversations' || view === 'jobs' ? 'simple-shell' : ''}`}>
    <header className="studio-header"><button className="brand" onClick={() => goto('conversations')} aria-label="BuildMate Review Studio"><span className="brand-mark">b.</span><span>BuildMate <em>Review Studio</em></span></button><div className="header-actions">{!actor && <label className="reviewer-field"><span>Your name</span><input aria-label="Reviewer name" value={reviewer} onChange={event => { setReviewer(event.target.value); localStorage.setItem('buildmate-reviewer', event.target.value); }} /></label>}{view !== 'jobs' && view !== 'personas' && <button className="text-button" disabled={busy || conversationState.busy} onClick={() => openModal('submit')}>Submit review</button>}</div></header>
    <div className="navigation-bar"><nav aria-label="Main navigation">{navigation.filter(item => ['catalog','personas','jobs','conversations'].includes(item.id)).map(item => <button key={item.id} className={view === item.id ? 'active' : ''} aria-current={view === item.id ? 'page' : undefined} onClick={() => goto(item.id)}>{item.label}</button>)}<details className="studio-more"><summary>More</summary><div className="studio-more-menu">{navigation.filter(item => ['research','submissions'].includes(item.id)).map(item => <button key={item.id} onClick={event => { goto(item.id); event.currentTarget.closest('details')?.removeAttribute('open'); }}>{item.label}</button>)}</div></details></nav></div>
'''+text[end:]
app.write_text(text,encoding='utf-8')

jobs=root/'client/Jobs.tsx'
text=jobs.read_text(encoding='utf-8')
text=text.replace("import { api, Field, Kicker, safeUrl } from './ui';", "import { api, Field, safeUrl } from './ui';")
text=text.replace("import './jobs.css';", "import './jobs.css';\nimport './simple-review.css';")
start=text.index('  return <main className="jobs-page">')
text=text[:start]+'''  return <main className="simple-jobs">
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
'''
jobs.write_text(text,encoding='utf-8')
print('Simplified the primary Studio layout, jobs and conversation routing.')
