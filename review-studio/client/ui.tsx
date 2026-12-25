import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Data, Json, ReviewRecord, Status } from '../shared/types';

export const statusLabels: Record<Status, string> = { pending: 'Pending', needs_changes: 'Needs changes', accepted: 'Accepted', excluded: 'Excluded', needs_rereview: 'Needs re-review' };
export const kindLabels = { catalog: 'Catalog offers', research: 'Research cards', sources: 'Sources', conversations: 'Conversations' };
export const obj = (value: Json | undefined): Data => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
export const arr = (value: Json | undefined): Json[] => Array.isArray(value) ? value : [];
export const str = (value: Json | undefined): string => value == null ? '' : typeof value === 'string' ? value : String(value);
export const words = (value: string) => value.replaceAll('_', ' ').replace(/\b\w/g, letter => letter.toUpperCase());
export const date = (value: string) => value ? new Date(value).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Not recorded';
export const money = (value: Json | undefined) => typeof value === 'number' ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value) : 'Not priced';
export const safeUrl = (value: Json | undefined): string | undefined => typeof value === 'string' && /^https?:\/\//i.test(value) ? value : undefined;
export const recordFamily = (record: ReviewRecord) => record.kind === 'catalog' ? str(obj(record.data.mapping).family) : record.kind === 'conversations' ? str(record.data.scenario_family) : arr(record.data.families).map(str).join(', ');

export async function api<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(`/api/${path}`, body === undefined ? undefined : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok) throw new Error(response.status === 409 ? `${result.error || 'This workspace changed in another tab.'} Your draft is still here. Copy your edits before refreshing to load the latest revision.` : result.error || `Request failed (${response.status})`);
  return result as T;
}

export function Badge({ status }: { status: Status }) { return <span className={`badge status-${status}`}><span />{statusLabels[status]}</span>; }
export function Kicker({ children }: { children: ReactNode }) { return <div className="kicker">{children}</div>; }
export function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) { return <section className="editor-section"><div className="section-heading"><h3>{title}</h3>{aside}</div>{children}</section>; }
export function ExternalLink({ href, children = 'Open original ↗' }: { href: Json | undefined; children?: ReactNode }) { const url = safeUrl(href); return url ? <a className="external-link" href={url} target="_blank" rel="noreferrer">{children}</a> : <span className="muted">No source URL</span>; }
export function Field({ label, value, onChange, multiline = false, hint, type = 'text', rows, placeholder }: { label: string; value: string; onChange: (value: string) => void; multiline?: boolean; hint?: string; type?: string; rows?: number; placeholder?: string }) {
  return <label className={`field ${multiline ? 'wide-field' : ''}`}><span>{label}</span>{multiline ? <textarea value={value} rows={rows || 4} onChange={event => onChange(event.target.value)} placeholder={placeholder} /> : <input type={type} value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} />}{hint && <small>{hint}</small>}</label>;
}
export function SelectField({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void }) { return <label className="field"><span>{label}</span><select value={value} onChange={event => onChange(event.target.value)}>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>; }
export function ArrayField({ label, value, onChange, lines = false, hint }: { label: string; value: Json | undefined; onChange: (value: Json[]) => void; lines?: boolean; hint?: string }) {
  const [text, setText] = useState(arr(value).map(str).join(lines ? '\n' : ', '));
  return <Field label={label} value={text} multiline={lines} rows={3} hint={hint || (lines ? 'One item per line.' : 'Separate IDs with commas.')} onChange={next => { setText(next); onChange(next.split(lines ? '\n' : ',').map(item => item.trim()).filter(Boolean)); }} />;
}
export function JsonField({ label, value, onChange, onValidity }: { label: string; value: Json | undefined; onChange: (value: Json) => void; onValidity: (label: string, invalid: boolean) => void }) {
  const [text, setText] = useState(JSON.stringify(value ?? {}, null, 2));
  const [error, setError] = useState(false);
  const lastValue = useRef(JSON.stringify(value ?? {}));
  useEffect(() => {
    const serialized = JSON.stringify(value ?? {});
    if (serialized !== lastValue.current) {
      setText(JSON.stringify(value ?? {}, null, 2));
      setError(false);
      onValidity(label, false);
      lastValue.current = serialized;
    }
  }, [value, label, onValidity]);
  return <div className="json-field"><Field label={label} value={text} multiline rows={7} onChange={next => { setText(next); try { const parsed = JSON.parse(next) as Json; if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') throw new Error(); lastValue.current = JSON.stringify(parsed); setError(false); onValidity(label, false); onChange(parsed); } catch { setError(true); onValidity(label, true); } }} />{error && <p className="inline-error">Enter a valid JSON object before saving.</p>}</div>;
}
export function Empty({ title, children }: { title: string; children?: ReactNode }) { return <div className="empty-state"><span className="empty-mark">◇</span><h3>{title}</h3><p>{children}</p></div>; }
export function BeforeAfter({ before, after }: { before: Json | undefined; after: Json | undefined }) { if (JSON.stringify(before) === JSON.stringify(after)) return null; return <details className="before-after"><summary>Compare with original</summary><div className="comparison"><div><Kicker>Original snapshot</Kicker><pre>{typeof before === 'string' ? before : JSON.stringify(before, null, 2)}</pre></div><div><Kicker>Working copy</Kicker><pre>{typeof after === 'string' ? after : JSON.stringify(after, null, 2)}</pre></div></div></details>; }
export function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) { return <div className="modal-backdrop" onClick={event => { if (event.target === event.currentTarget) close(); }}><section role="dialog" aria-modal="true" aria-label={title} className="modal"><div className="modal-heading"><h2>{title}</h2><button className="icon-button" aria-label="Close dialog" onClick={close}>×</button></div>{children}</section></div>; }
