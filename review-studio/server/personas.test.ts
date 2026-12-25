import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PersonaStore } from './personas.ts';
import { ReviewStore } from './store.ts';
import { createApp } from './app.ts';
import type { PersonaData, PersonasWorkspace } from '../shared/personas.ts';

const profile: PersonaData = {
  icon: '🌱', name: 'Alex', role: 'Hands-on hobbyist', background: 'Comfortable with small electronics projects.',
  interests: ['Gardening', 'Making things'], goal: 'Choose a board for a useful weekend project.',
  constraints: 'Limited weekend time.', interactionStyle: 'Starts with the project idea.',
  keepEngaged: 'Clear trade-offs and room to grow.', exampleQuestion: 'Which board should I use to monitor my plants?',
};

async function fixture() {
  const projectRoot = await mkdtemp(join(tmpdir(), 'review-personas-'));
  const dataRoot = join(projectRoot, 'working');
  await mkdir(join(projectRoot, 'review-studio'));
  await mkdir(dataRoot);
  const seedPath = join(projectRoot, 'review-studio/personas.seed.json');
  await writeFile(seedPath, JSON.stringify({ personas: [{ id: 'hobbyist', data: profile }], researchBasis: [{ title: 'Persona research', url: 'https://example.com/personas' }] }));
  const originalWorkspace = JSON.stringify({ version: 184, records: [{ kind: 'catalog', status: 'accepted', revision: 3 }] });
  await writeFile(join(dataRoot, 'workspace.json'), originalWorkspace);
  return { projectRoot, dataRoot, seedPath, originalWorkspace, store: new PersonaStore({ projectRoot, dataRoot }) };
}

test('personas seed once and saved edits survive reopening without changing review records', async () => {
  const f = await fixture();
  const initial = await f.store.getWorkspace();
  assert.equal(initial.status, 'draft_assumptions');
  assert.equal(initial.personas[0].data.name, 'Alex');
  const edited = await f.store.update('hobbyist', { expectedVersion: initial.version, reviewer: '', data: { ...profile, name: 'Robin' } });
  assert.equal(edited.personas[0].updatedBy.name, 'Local editor');
  await writeFile(f.seedPath, JSON.stringify({ personas: [], researchBasis: [] }));
  const reopened = await new PersonaStore(f).getWorkspace();
  assert.equal(reopened.personas[0].data.name, 'Robin');
  assert.equal(reopened.version, edited.version);
  assert.equal(reopened.researchBasis.length, 1);
  assert.equal(await readFile(join(f.dataRoot, 'workspace.json'), 'utf8'), f.originalWorkspace);
});

test('new personas persist with generated identities and concurrent edits retain the saved version', async () => {
  const f = await fixture();
  const initial = await f.store.getWorkspace();
  const saved = await f.store.create({ expectedVersion: initial.version, reviewer: ' Sam ', data: { ...profile, name: 'Jamie', role: 'Student' } });
  const created = saved.personas[1];
  assert.match(created.id, /^[0-9a-f-]{36}$/);
  assert.deepEqual(created.updatedBy, { name: 'Sam', identity: 'local' });
  assert.equal((await new PersonaStore(f).getWorkspace()).personas[1].data.name, 'Jamie');
  await assert.rejects(f.store.update('hobbyist', { expectedVersion: initial.version, reviewer: '', data: profile }), /changed.*Refresh/i);
  assert.equal((await f.store.getWorkspace()).personas.length, 2);
});

test('persona API loads, creates and edits profiles using the existing local request rules', async () => {
  const f = await fixture();
  const app = createApp(new ReviewStore(f));
  const response = await app.request('/api/personas');
  assert.equal(response.status, 200);
  const initial = await response.json() as PersonasWorkspace;
  const headers = { 'Content-Type': 'application/json', Origin: 'http://localhost', 'Tailscale-User-Login': 'reviewer@example.com' };
  const createResponse = await app.request('/api/personas', { method: 'POST', headers, body: JSON.stringify({ expectedVersion: initial.version, reviewer: '', data: { ...profile, name: 'Morgan' } }) });
  assert.equal(createResponse.status, 200);
  const created = await createResponse.json() as PersonasWorkspace;
  const persona = created.personas.at(-1)!;
  assert.equal(persona.updatedBy.identity, 'tailscale');
  const editResponse = await app.request(`/api/personas/${persona.id}`, { method: 'POST', headers, body: JSON.stringify({ expectedVersion: created.version, reviewer: '', data: { ...persona.data, goal: 'Compare boards for a tenth project.' } }) });
  assert.equal(editResponse.status, 200);
  const edited = await editResponse.json() as PersonasWorkspace;
  assert.equal(edited.personas.at(-1)!.data.goal, 'Compare boards for a tenth project.');
  const invalid = await app.request(`/api/personas/${persona.id}`, { method: 'POST', headers, body: JSON.stringify({ expectedVersion: edited.version, reviewer: '', data: { ...persona.data, name: ' ' } }) });
  assert.equal(invalid.status, 400);
  assert.equal(await readFile(join(f.dataRoot, 'workspace.json'), 'utf8'), f.originalWorkspace);
});
