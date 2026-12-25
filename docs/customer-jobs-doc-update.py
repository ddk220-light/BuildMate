from pathlib import Path
root=Path(__file__).resolve().parents[1]
roadmap=root/'docs/retailer-advisor-roadmap.md'
text=roadmap.read_text(encoding='utf-8')
start=text.index('**Current product-design step')
end=text.index('The retailer catalog remains',start)
text=text[:start]+'''**Current product-design step — Personas → customer jobs → conversations.** Nine editable jobs now describe customer outcomes: automation, monitoring, recreating useful devices, practical learning and experiments, prototyping, integration and expansion. Each has current tools and an evidence-based priority rationale. BuildMate's proposed role comes after job review. Public sources establish recurring themes, not a measured popularity ranking. See the [customer jobs and research](buildmate-jobs-to-be-done.md).

**Latest conversation revision: 9 openers, 14 reference dialogues, human review pending.** Exactly one opener per persona explicitly compares Pi and Pico. Four task-specific openers go directly to three options; five have one relevant answered/skipped question. The default Studio collection shows this revised set. Twenty-five historical development dialogues are accessible separately. See the [current batch, research and self-review](../research/raspberry-pi-rag/2026-09-09-customer-jobs/README.md).

**Spike 1 — catalog: complete for the September 7 snapshot.** All 47 catalog approvals remain intact. This is still a dated retailer/category spike, not a generalized ingestion product.

**Spike 2 — research/RAG: previous source-only index available; revised-query verification pending.** The September 8 index contains 204 chunks from 25,696 selected words, with 52,309 captured words. Its recorded retrieval limitations still apply. This revision reuses that evidence and adds five cards plus six focused source notes in Studio. The new notes have not been embedded and the revised queries have not been retrieval-tested. Do this before model evaluation; keep authored reference answers out of RAG. See the [previous retrieval report](../research/raspberry-pi-rag/2026-09-08-jtbd/RETRIEVAL-REVIEW.md).

**Spike 3 — choice baseline: revised references delivered; model evaluation pending.** The user chooses from three explained options or supplies context to revise the list. Clarification is optional and only asks for a decision-relevant missing constraint. Human review precedes baseline answer generation and training.

The [local Review Studio](../review-studio/README.md) is available on [private Tailnet HTTPS](https://dragonstar.tail82a190.ts.net:8444/). It contains 47 approved catalog offers, 61 research cards, 102 sources and 39 saved conversation records (14 current plus 25 earlier drafts). All 224 unrelated review records survived the latest import unchanged. Save edits, accept or request changes, then Submit review and return with “process reviews”. No training or public deployment has started.

'''+text[end:]
text=text.replace('DEV[3. 25 draft development dialogues]','DEV[3. 14 current customer-job dialogues]')
text=text.replace('JOBS[Nine buying jobs]','JOBS[Nine customer jobs]')
text=text.replace('45 cards, 59 source URLs, 811 source passages plus 56 card passages; three new choice retrieval probes','204-chunk source-only index from the previous batch; six supplemental source notes saved, with revised retrieval probes pending')
text=text.replace('25 structured choice scenarios, editable option cards and replay exports; human review and model interactions remain','Nine openers / 14 current reference dialogues with editable choices; human review and model interactions remain')
roadmap.write_text(text,encoding='utf-8')
readme=root/'review-studio/README.md'
text=readme.read_text(encoding='utf-8')
marker='## Current customer-job revision'
if marker not in text:
 text=text.replace('## Review flow','''## Current customer-job revision

The Jobs to Be Done tab now starts with customer outcomes and research priorities, not why someone would choose BuildMate. There are three jobs per persona. Sources and assumptions are shown with each job.

Conversations defaults to **Current customer-job examples**: nine openers and 14 reference dialogues. Four go directly to three choices; five have answered/skipped variants of one relevant question. Only one opener per persona explicitly compares Pi and Pico. Use **Earlier development drafts** for the previous 25 DEV records. The superseded JT drafts are retained in backups and provenance files. All catalog approvals remain intact.

See the [current research, dialogue coverage and limitations](../research/raspberry-pi-rag/2026-09-09-customer-jobs/README.md). New source notes are available in Studio; the previous vector index has not been rebuilt for them. Human review, model evaluation and training remain pending.

## Review flow''',1)
readme.write_text(text,encoding='utf-8')
app=root/'review-studio/client/App.tsx'
text=app.read_text(encoding='utf-8')
text=text.replace('<span>{recordFamily(item)}</span></div><strong>{item.title}', '<span>{item.data.job_id ? (item.data.branch === \'direct\' ? \'Direct choices\' : \'Question \' + str(item.data.branch)) : recordFamily(item)}</span></div><strong>{item.title}')
app.write_text(text,encoding='utf-8')
print('Updated roadmap, Studio documentation and conversation-path labels.')
