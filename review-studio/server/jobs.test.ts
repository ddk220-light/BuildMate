import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ReviewStore } from './store.ts';
import { createApp } from './app.ts';

test('jobs save current alternatives and buying outcomes across personas without changing existing design or review data', async () => {
  const projectRoot = await mkdtemp(join(tmpdir(), 'review-jobs-'));
  const dataRoot = join(projectRoot, 'working');
  await mkdir(join(projectRoot, 'review-studio'));
  await mkdir(dataRoot);
  const data = {
    title: 'Buy with confidence', situation: 'I am comparing unfamiliar board variants.',
    motivation: 'Understand the differences that matter to my purchase.', outcome: 'Commit my budget without second-guessing.',
    currentTools: [{ name: 'Product pages', usage: 'Compare several tabs.', friction: 'I translate each specification myself.', url: 'https://www.adafruit.com/category/105' }],
    buildmateRole: 'Connect the differences to the buying constraints.', switchRequirement: 'Let me verify claims in the original sources.',
    purchaseOutcome: 'Buy one suitable Pi or Pico from Adafruit.', notes: 'A hypothesis to review.'
  };
  const jobs = ['hobbyist', 'student', 'experienced-builder'].flatMap(personaId => [1, 2, 3].map(n => ({ id: `${personaId}-${n}`, personaId, data, evidenceIds: [] })));
  await writeFile(join(projectRoot, 'review-studio/jobs.seed.json'), JSON.stringify({ jobs, sources: [] }));
  const originals = { 'workspace.json': '{"version":185}', 'personas.json': '{"version":2}', 'journeys.json': '{"version":1,"tutorialText":"Saved tutorial"}' };
  for (const [name, content] of Object.entries(originals)) await writeFile(join(dataRoot, name), content);
  const app = createApp(new ReviewStore({ projectRoot, dataRoot }));
  const initialResponse = await app.request('/api/jobs');
  assert.equal(initialResponse.status, 200);
  const initial = await initialResponse.json();
  assert.equal(initial.status, 'research_informed_drafts');
  assert.equal(initial.jobs.length, 9);
  const edited = { ...data, currentTools: [...data.currentTools, { name: 'Adafruit forums', usage: 'Search an exact variant.', friction: 'Match the answer to my own constraints.', url: 'https://forums.adafruit.com/' }], purchaseOutcome: 'Buy the compatible Pi or Pico from Adafruit after checking the exact variant.' };
  const saved = await app.request('/api/jobs/student-2', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://localhost' },
    body: JSON.stringify({ expectedVersion: initial.version, reviewer: 'Test editor', data: edited })
  });
  assert.equal(saved.status, 200);
  await writeFile(join(projectRoot, 'review-studio/jobs.seed.json'), JSON.stringify({ jobs: [], sources: [] }));
  const reopened = await createApp(new ReviewStore({ projectRoot, dataRoot })).request('/api/jobs');
  const result = await reopened.json();
  assert.equal(result.version, 2);
  assert.deepEqual(result.jobs.find((job: {id: string}) => job.id === 'student-2').data, edited);
  assert.deepEqual(result.jobs.find((job: {id: string}) => job.id === 'hobbyist-1').data, data);
  for (const personaId of ['hobbyist', 'student', 'experienced-builder']) assert.equal(result.jobs.filter((job: {personaId: string}) => job.personaId === personaId).length, 3);
  for (const [name, content] of Object.entries(originals)) assert.equal(await readFile(join(dataRoot, name), 'utf8'), content);
});
