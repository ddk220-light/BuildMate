import type { Data, Json, ReviewRecord, Workspace } from '../shared/types';
import { ArrayField, BeforeAfter, ExternalLink, Field, JsonField, Kicker, Section, SelectField, arr, date, money, obj, str, words } from './ui';

interface EditorProps { record: ReviewRecord; data: Data; onChange: (data: Data) => void; onValidity: (label: string, invalid: boolean) => void; workspace: Workspace }

export function CatalogEditor({ record, data, onChange, onValidity }: EditorProps) {
  const offer = obj(data.offer), mapping = obj(data.mapping), attributes = obj(mapping.variant_attributes);
  const originalOffer = obj(record.original.offer);
  const priceFields = ['price_usd', 'sale_price_usd', 'availability'];
  const corrected = priceFields.some(key => offer[key] !== originalOffer[key]);
  const unsavedCorrection = priceFields.some(key => offer[key] !== obj(record.data.offer)[key]);
  const correctionRevision = [...record.history].reverse().find(revision => revision.changedFields.some(field => priceFields.some(key => field === `offer.${key}`)));
  const editOffer = (key: string, value: Json) => onChange({ ...data, offer: { ...offer, [key]: value } });
  const editMapping = (key: string, value: Json) => onChange({ ...data, mapping: { ...mapping, [key]: value } });
  return <>
    <div className="snapshot-strip"><div><Kicker>{corrected ? 'Manually corrected price' : 'Snapshot price'}</Kicker><strong>{money(offer.sale_price_usd ?? offer.price_usd)}</strong></div><div><Kicker>{corrected ? 'Working availability' : 'Snapshot availability'}</Kicker><strong className={str(offer.availability).includes('unresolved') ? 'amber-text' : ''}>{words(str(offer.availability))}</strong></div></div>
    {corrected && <div className="notice"><strong>Manual correction</strong>{unsavedCorrection ? ' · unsaved working copy' : correctionRevision ? ` · ${correctionRevision.actor.name} · ${date(correctionRevision.createdAt)}` : ' · saved working copy'}<p className="caption">Original API snapshot: {money(originalOffer.sale_price_usd ?? originalOffer.price_usd)} · {words(str(originalOffer.availability))} · stock code {str(originalOffer.stock_raw)}.</p>{!unsavedCorrection && correctionRevision && <p className="caption">{correctionRevision.reason}{correctionRevision.supportingUrl && <> · <ExternalLink href={correctionRevision.supportingUrl}>Supporting source ↗</ExternalLink></>}</p>}</div>}
    <p className="caption">Original API capture {date(str(originalOffer.fetched_at))}. {corrected ? 'The correction above is separate from the original capture.' : 'Price and stock describe this saved snapshot.'} Current checkout availability has not been checked by this studio.</p>
    <Section title="Retailer listing" aside={<ExternalLink href={offer.product_url}>Adafruit listing ↗</ExternalLink>}>
      <Field label="Curated product name" value={str(offer.name)} onChange={value => editOffer('name', value)} />
      <div className="field-grid"><Field label="Device class" value={str(offer.device_class)} onChange={value => editOffer('device_class', value)} /><Field label="Offer kind" value={str(offer.offer_kind)} onChange={value => editOffer('offer_kind', value)} /></div>
      <Field label="Description & bundle contents" value={str(offer.description_text)} multiline rows={7} onChange={value => editOffer('description_text', value)} />
    </Section>
    <Section title="Hardware identity & variant">
      <div className="field-grid"><Field label="Hardware family" value={str(mapping.family)} onChange={value => editMapping('family', value)} /><Field label="Mapped offer kind" value={str(mapping.offer_kind)} onChange={value => editMapping('offer_kind', value)} /></div>
      <Field label="Exact identity status" value={str(mapping.identity_status)} onChange={value => editMapping('identity_status', value)} hint="An unresolved identity may be documented and accepted, but is not a confirmed SKU selection." />
      <Field label="Bundle contents status" value={str(mapping.bundle_contents_status)} onChange={value => editMapping('bundle_contents_status', value)} />
      <div className="field-grid">{Object.entries(attributes).map(([key, value]) => typeof value === 'boolean' ? <SelectField key={key} label={words(key)} value={String(value)} options={[{ value: 'true', label: 'Yes' }, { value: 'false', label: 'No' }]} onChange={next => editMapping('variant_attributes', { ...attributes, [key]: next === 'true' })} /> : <Field key={key} label={words(key)} value={str(value)} type={typeof value === 'number' ? 'number' : 'text'} onChange={next => editMapping('variant_attributes', { ...attributes, [key]: typeof value === 'number' ? next === '' ? null : Number(next) : next })} />)}</div>
      <details className="quiet-details"><summary>All variant attributes</summary><JsonField label="Variant attributes (JSON)" value={mapping.variant_attributes} onChange={value => editMapping('variant_attributes', value)} onValidity={onValidity} /></details>
      <ArrayField label="Manufacturer source IDs" value={mapping.manufacturer_source_ids} onChange={value => editMapping('manufacturer_source_ids', value)} />
      <Field label="Mapping notes" value={str(mapping.notes)} multiline rows={3} onChange={value => editMapping('notes', value)} />
    </Section>
    <Section title="Manual price & availability correction">
      <p className="caption">Enter a reason and supporting URL in the review notes below. A correction preserves the original API values and capture time.</p>
      <div className="field-grid"><Field label="Price · USD" value={str(offer.price_usd)} type="number" onChange={value => editOffer('price_usd', value === '' ? null : Number(value))} /><Field label="Sale price · USD" value={str(offer.sale_price_usd)} type="number" onChange={value => editOffer('sale_price_usd', value === '' ? null : Number(value))} /></div>
      <Field label="Availability" value={str(offer.availability)} onChange={value => editOffer('availability', value)} hint={`Original stock code: ${str(obj(record.original.offer).stock_raw)}. Unknown codes require independent verification.`} />
      <Field label="Price / availability basis" value={str(offer.price_basis)} onChange={value => editOffer('price_basis', value)} />
    </Section>
    <BeforeAfter before={record.original} after={data} />
  </>;
}

export function ResearchEditor({ record, data, onChange, workspace }: EditorProps) {
  const edit = (key: string, value: Json) => onChange({ ...data, [key]: value });
  const sources = arr(data.sources).map(obj);
  const updateSource = (index: number, key: string, value: string) => edit('sources', sources.map((source, current) => current === index ? { ...source, [key]: value } : source));
  return <>
    <Section title="Research card">
      <Field label="Card title" value={str(data.title)} onChange={value => edit('title', value)} />
      <SelectField label="Research category" value={str(data.category)} options={workspace.dataset.categories.map(category => ({ value: category.id, label: category.title }))} onChange={value => edit('category', value)} />
      <ArrayField label="Related hardware families" value={data.families} onChange={value => edit('families', value)} />
    </Section>
    <Section title="Facts & interpretation"><Field label="Source facts" value={str(data.facts)} onChange={value => edit('facts', value)} multiline rows={6} hint="Claims grounded in the cited source records." /><Field label="Our guidance" value={str(data.guidance)} onChange={value => edit('guidance', value)} multiline rows={5} hint="Keep selection judgments distinct from source facts." /><Field label="Clarifying question" value={str(data.clarifying_question)} onChange={value => edit('clarifying_question', value || null)} multiline rows={3} /><Field label="Limitations & missing evidence" value={str(data.limitations)} onChange={value => edit('limitations', value || null)} multiline rows={4} /></Section>
    <Section title="Cited sources" aside={<button className="text-button" onClick={() => edit('sources', [...sources, { source_id: '', section: '' }])}>+ Add citation</button>}>
      {sources.map((source, index) => <div className="citation-editor" key={index}><div className="field-grid"><label className="field"><span>Source record</span><select value={str(source.source_id)} onChange={event => updateSource(index, 'source_id', event.target.value)}><option value="">Select a source…</option>{workspace.records.filter(item => item.kind === 'sources').map(item => <option key={item.key} value={item.id}>{item.id} · {item.title}</option>)}{source.source_id && !workspace.records.some(item => item.kind === 'sources' && item.id === source.source_id) && <option value={str(source.source_id)}>{str(source.source_id)} · missing</option>}</select></label><Field label="Cited section" value={str(source.section)} onChange={value => updateSource(index, 'section', value)} /></div><button className="text-button muted" onClick={() => edit('sources', sources.filter((_, current) => current !== index))}>Remove citation</button></div>)}
      <p className="caption">Use “Add source” in the Research index to register a new publisher URL. New URLs await capture and research.</p>
    </Section>
    <BeforeAfter before={record.original} after={data} />
  </>;
}

export function SourceEditor({ record, data, onChange }: EditorProps) {
  const edit = (key: string, value: Json) => onChange({ ...data, [key]: value });
  const urlChanged = data.url !== record.data.url;
  const captured = Boolean(data.capture_id || data.capture_status === 'captured');
  const pending = data.capture_status === 'pending' || !captured && !data.snapshot_text && !data.web_evidence;
  return <><div className="notice">{urlChanged ? 'Unsaved URL change — capture / research pending. The previous URL’s saved capture does not verify this page.' : pending ? 'Capture / research pending — this source has no saved capture for review yet.' : captured ? 'Saved capture available. Review its attribution, capture date and text in the evidence desk.' : data.web_evidence ? 'Partial capture — saved excerpts may not include the full publisher page.' : 'Review the saved source text and the publisher page before making a source decision.'}</div><Section title="Source attribution" aside={<ExternalLink href={data.url} />}><Field label="Source title" value={str(data.title)} onChange={value => edit('title', value)} /><Field label="Publisher" value={str(data.publisher)} onChange={value => edit('publisher', value)} /><Field label="Original URL" value={str(data.url)} type="url" onChange={value => edit('url', value)} /><Field label="Cited section / reviewer context" value={str(data.section)} multiline rows={3} onChange={value => edit('section', value)} /><Field label="Source notes / capture request" value={str(data.notes)} multiline rows={4} onChange={value => edit('notes', value)} /><div className="metadata"><span>Source ID <code>{record.id}</code></span><span>Latest check {str(data.checked_on) || 'Not recorded'}</span><span>Authority {words(str(data.authority)) || 'Manually entered'}</span></div></Section><BeforeAfter before={record.original} after={data} /></>;
}

function ChoiceOption({ option, index, edit, remove }: { option: Data; index: number; edit: (key: string, value: Json) => void; remove: () => void }) {
  const conditional = option.fit_status === 'conditional';
  return <article className={`choice-option ${conditional ? 'conditional-option' : ''}`} aria-label={`Option ${str(option.id) || index + 1}: ${str(option.product_name)}`}>
    <div className="choice-option-heading"><span className="choice-letter">{str(option.id) || '?'}</span><div><h4>{str(option.product_name) || 'Product name needed'}</h4><span className="choice-sku">SKU {str(option.sku_id) || '—'}</span></div><strong className="choice-price">{money(option.price_usd)}</strong></div>
    <div className="choice-best-for"><span>Best for</span><strong>{str(option.best_for)}</strong><span className={`choice-fit ${conditional ? 'conditional-fit' : ''}`}>{conditional ? 'Conditional' : 'Fits stated needs'}</span></div>
    <p className="choice-key-spec">{str(option.key_spec)}</p>
    <dl className="choice-reasons"><div><dt>Why it fits</dt><dd>{str(option.why_it_fits)}</dd></div><div><dt>Tradeoff</dt><dd>{str(option.tradeoff)}</dd></div></dl>
    {option.condition && <div className="choice-condition"><strong>Condition</strong><p>{str(option.condition)}</p></div>}
    <div className="choice-growth"><span>Room to grow</span><ul>{arr(option.growth_examples).map((example, item) => <li key={item}>{str(example)}</li>)}</ul></div>
    {option.product_url && <ExternalLink href={option.product_url}>Adafruit product listing ↗</ExternalLink>}
    <p className="choice-snapshot">Snapshot {str(option.price_checked_on) || 'date needed'} · {words(str(option.availability)) || 'Availability needed'}</p>
    <details className="choice-edit"><summary>Edit option {str(option.id) || index + 1} · details & evidence</summary>
      <div className="field-grid"><Field label="Option ID" value={str(option.id)} onChange={value => edit('id', value)} /><Field label="Catalog SKU" value={str(option.sku_id)} onChange={value => edit('sku_id', value)} /></div>
      <Field label="Product name" value={str(option.product_name)} onChange={value => edit('product_name', value)} />
      <Field label="Best for" value={str(option.best_for)} onChange={value => edit('best_for', value)} />
      <Field label="Key specification" value={str(option.key_spec)} onChange={value => edit('key_spec', value)} />
      <Field label="Why it fits" value={str(option.why_it_fits)} onChange={value => edit('why_it_fits', value)} multiline rows={3} />
      <Field label="Tradeoff" value={str(option.tradeoff)} onChange={value => edit('tradeoff', value)} multiline rows={3} />
      <ArrayField label="Growth examples" value={option.growth_examples} onChange={value => edit('growth_examples', value)} lines />
      <div className="field-grid"><Field label="Snapshot price · USD" value={str(option.price_usd)} type="number" onChange={value => edit('price_usd', value === '' ? null : Number(value))} /><Field label="Price checked on" value={str(option.price_checked_on)} type="date" onChange={value => edit('price_checked_on', value)} /></div>
      <Field label="Snapshot availability" value={str(option.availability)} onChange={value => edit('availability', value)} />
      <SelectField label="Fit status" value={str(option.fit_status)} options={[{ value: 'fit', label: 'Fits stated needs' }, { value: 'conditional', label: 'Conditional' }]} onChange={value => edit('fit_status', value)} />
      <Field label="Condition / required constraint change" value={str(option.condition)} onChange={value => edit('condition', value)} multiline rows={3} />
      <ArrayField label="Option evidence card IDs" value={option.evidence_card_ids} onChange={value => edit('evidence_card_ids', value)} />
      <button className="text-button muted" onClick={remove}>Remove option {str(option.id) || index + 1}</button>
    </details>
  </article>;
}

export function ConversationEditor({ record, data, onChange, onValidity, workspace, onNavigate, focusedTurn, setFocusedTurn }: EditorProps & { onNavigate: (record: ReviewRecord) => void; focusedTurn: number | null; setFocusedTurn: (index: number) => void }) {

  const paired = workspace.records.find(item => item.kind === 'conversations' && item.id !== record.id && data.conversation_group_id && item.data.conversation_group_id === data.conversation_group_id);
  const messages = arr(data.messages).map(obj);
  const choiceFlow = data.interaction_contract === 'three_options_v1';
  const originalMessages = arr(record.original.messages).map(obj);
  const edit = (key: string, value: Json) => onChange({ ...data, [key]: value });
  const editMessage = (index: number, key: string, value: Json) => edit('messages', messages.map((message, current) => current === index ? { ...message, [key]: value } : message));
  const editReference = (index: number, key: string, value: Json) => editMessage(index, 'reference', { ...obj(messages[index].reference), [key]: value });
  return <>
    {data.job_id ? <Section title="Customer job" aside={paired && <button className="text-button" onClick={() => onNavigate(paired)}>View {str(paired.data.branch)} version ↗</button>}><p><strong>{str(data.persona_name)}</strong></p><p>{str(data.job_title)}</p><div className="metadata"><span>{str(data.conversation_group_id)} · {data.branch === 'direct' ? 'Direct choices · no clarification needed' : 'Question ' + str(data.branch)}</span><span> · {record.status === 'accepted' ? 'Accepted for this revision' : 'Self-reviewed reference · human review pending'}</span></div><p className="caption">{data.branch === 'direct' ? 'The opening request already supplies enough context to offer three choices.' : 'One opener, one relevant optional question. Compare the choices when it is answered or skipped.'}</p><details className="quiet-details"><summary>Persona and job tags · clarification reasoning</summary><ArrayField label="Tags" value={data.tags} onChange={value => edit('tags', value)} /><p className="caption">{str(obj(data.clarification).reason)}</p></details></Section> : <Section title="Scenario"><Field label="Scenario title" value={str(data.title)} onChange={value => edit('title', value)} /><div className="field-grid"><Field label="Project / scenario family" value={str(data.scenario_family)} onChange={value => edit('scenario_family', value)} /><ArrayField label="Tags" value={data.tags} onChange={value => edit('tags', value)} /></div><Field label="Expected resolution" value={str(data.expected_resolution)} onChange={value => edit('expected_resolution', value)} multiline rows={3} /></Section>}

    <div className="conversation-intro"><Kicker>Reference dialogue · {messages.length} messages</Kicker><p>Authored guidance for review. These are proposed reference answers; no model has been run.</p>{choiceFlow && <div className="choice-flow"><span>0–1 optional question</span><span aria-hidden="true">→</span><span>Three options</span><span aria-hidden="true">→</span><strong>User picks</strong></div>}</div>
    <div className="dialogue">{messages.map((message, index) => {
      const assistant = message.role === 'assistant', reference = obj(message.reference);
      const options = arr(reference.options).map(obj), selection = obj(message.selection);
      const editOption = (optionIndex: number, key: string, value: Json) => editReference(index, 'options', options.map((option, current) => current === optionIndex ? { ...option, [key]: value } : option));
      return <article key={index} className={`message ${assistant ? 'assistant-message' : 'user-message'} ${focusedTurn === index ? 'focused-message' : ''}`} onFocus={() => { if (assistant) setFocusedTurn(index); }}>
        <div className="message-heading"><span className="message-number">{String(Math.floor(index / 2) + 1).padStart(2, '0')}</span><strong>{assistant ? 'Reference answer' : 'User'}</strong>{assistant && <button className="text-button" onClick={() => setFocusedTurn(index)}>{focusedTurn === index ? 'Evidence focused ↗' : 'View evidence ↗'}</button>}</div>
        {choiceFlow && assistant && reference.action === 'clarify' && <div className="choice-turn-label">Optional question · user can skip</div>}
        {choiceFlow && !assistant && message.selection != null && <div className="choice-turn-label user-choice-label">User picked {str(selection.option_id) || '—'} · SKU {str(selection.sku_id) || '—'}</div>}
        {choiceFlow && assistant && reference.action === 'confirm_selection' && <div className="choice-turn-label user-choice-label">Choice confirmed · end of conversation</div>}
        <Field label={`${assistant ? 'Reference answer' : 'User message'} · ${index + 1}`} value={str(message.content)} onChange={value => editMessage(index, 'content', value)} multiline rows={Math.max(3, Math.min(10, Math.ceil(str(message.content).length / 83)))} />
        {!data.job_id && <BeforeAfter before={originalMessages[index]?.content} after={message.content} />}
        {assistant && options.length > 0 && <div className="choice-options" aria-label="Product options">{options.map((option, optionIndex) => <ChoiceOption key={optionIndex} option={option} index={optionIndex} edit={(key, value) => editOption(optionIndex, key, value)} remove={() => editReference(index, 'options', options.filter((_, current) => current !== optionIndex))} />)}</div>}
        {choiceFlow && !assistant && <details className="turn-criteria"><summary>Selection metadata · {message.selection != null ? 'explicit user pick' : 'request or new context'}</summary><SelectField label={`User turn type · message ${index + 1}`} value={message.selection == null ? 'context' : 'selection'} options={[{ value: 'context', label: 'Request, answer or new context' }, { value: 'selection', label: 'Explicit selection from latest options' }]} onChange={value => editMessage(index, 'selection', value === 'context' ? null : { option_id: '', sku_id: '' })} />{message.selection != null && <><div className="field-grid"><Field label="Picked option ID" value={str(selection.option_id)} onChange={value => editMessage(index, 'selection', { ...selection, option_id: value })} /><Field label="Picked SKU" value={str(selection.sku_id)} onChange={value => editMessage(index, 'selection', { ...selection, sku_id: value })} /></div><p className="caption">Record the user’s explicit pick from the latest displayed set.</p></>}</details>}
        {assistant && <details className="turn-criteria"><summary><span>Intended action: <strong>{words(str(reference.action))}</strong></span><span>References & review criteria</span></summary><SelectField label={`Intended action · message ${index + 1}`} value={str(reference.action)} options={choiceFlow ? [{ value: 'clarify', label: 'Clarify · optional question' }, { value: 'offer_options', label: 'Offer three options' }, { value: 'confirm_selection', label: 'Confirm user selection' }, ...(['recommend', 'no_match'].includes(str(reference.action)) ? [{ value: str(reference.action), label: `${words(str(reference.action))} · historical action` }] : [])] : [{ value: 'clarify', label: 'Clarify' }, { value: 'recommend', label: 'Recommend' }, { value: 'no_match', label: 'No match' }]} onChange={value => editReference(index, 'action', value)} />{choiceFlow && reference.action === 'offer_options' && options.length < 3 && <button className="text-button add-choice-option" onClick={() => editReference(index, 'options', [...options, { id: ['A', 'B', 'C'].find(id => !options.some(option => option.id === id)) || '', sku_id: '', product_name: '', best_for: '', key_spec: '', why_it_fits: '', tradeoff: '', growth_examples: [], price_usd: null, price_checked_on: '2026-09-07', availability: '', fit_status: 'fit', condition: '', evidence_card_ids: [] }])}>+ Add option card</button>}<ArrayField label="Evidence card IDs" value={reference.evidence_card_ids} onChange={value => editReference(index, 'evidence_card_ids', value)} /><div className="field-grid"><ArrayField label="Referenced catalog SKUs" value={reference.catalog_sku_ids} onChange={value => editReference(index, 'catalog_sku_ids', value)} /><ArrayField label={choiceFlow ? 'Confirmed user-selected SKUs' : 'Selected SKUs'} value={reference.selected_sku_ids} onChange={value => editReference(index, 'selected_sku_ids', value)} /></div><ArrayField label="Must cover" value={reference.must_cover} onChange={value => editReference(index, 'must_cover', value)} lines /><ArrayField label="Must avoid" value={reference.must_avoid} onChange={value => editReference(index, 'must_avoid', value)} lines /></details>}
      </article>;
    })}</div>
    {!data.job_id && <Section title="Constraints & acceptable outcomes"><JsonField label="Final stated constraints (JSON)" value={data.final_constraints} onChange={value => edit('final_constraints', value)} onValidity={onValidity} /><ArrayField label="Acceptable alternatives" value={data.acceptable_alternatives} onChange={value => edit('acceptable_alternatives', value)} lines /><ArrayField label="Known gaps" value={data.known_gaps} onChange={value => edit('known_gaps', value)} lines /></Section>}
  </>;
}
