import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ReviewStore } from './store.ts';
import { createApp } from './app.ts';

const data = {
  title: 'Idea to shortlist', summary: 'Choose one board for a project.', personaIds: ['hobbyist'],
  startingPoint: 'A project idea.', exampleRequest: 'Which board fits my plant monitor?',
  inputGuidance: 'Describe the desired result.', decision: 'A suitable starting board.',
  optionalQuestion: 'Does it need to connect to Wi-Fi?',
  comparisonCriteria: ['Project fit', 'Setup effort'], successCriteria: 'The visitor chooses one board.',
  refinementExample: 'It needs to run without a computer.', tutorialText: '',
};
type Result = { version: number; status: string; journeys: { id: string; inputKind: string; data: typeof data }[] };

async function fixture() {
  const projectRoot = await mkdtemp(join(tmpdir(), 'review-journeys-'));
  const dataRoot = join(projectRoot, 'working');
  await mkdir(join(projectRoot, 'review-studio'));
  await mkdir(dataRoot);
  const journeys = [
    { id: 'idea-to-shortlist', icon: '💡', inputKind: 'project_text', data },
    { id: 'first-learning-board', icon: '🎓', inputKind: 'learning_goal', data: { ...data, title: 'First learning board', personaIds: ['student'] } },
    { id: 'tutorial-to-board', icon: '📖', inputKind: 'tutorial_text', data: { ...data, title: 'Tutorial to compatible purchase' } },
  ];
  await writeFile(join(projectRoot, 'review-studio/journeys.seed.json'), JSON.stringify({ journeys, researchBasis: [] }));
  const originals = { 'workspace.json': '{"version":185,"records":[{"kind":"catalog","status":"accepted"}]}', 'personas.json': '{"version":2,"personas":[{"id":"hobbyist"}]}' };
  for (const [file, content] of Object.entries(originals)) await writeFile(join(dataRoot, file), content);
  return { projectRoot, dataRoot, originals, app: createApp(new ReviewStore({ projectRoot, dataRoot })) };
}
const headers = { 'Content-Type': 'application/json', Origin: 'http://localhost', 'Tailscale-User-Login': 'reviewer@example.com' };

test('the three agreed journeys load and edited details persist without touching reviews or personas', async () => {
  const f = await fixture();
  const response = await f.app.request('/api/journeys');
  assert.equal(response.status, 200);
  const initial = await response.json() as Result;
  assert.equal(initial.status, 'agreed_starting_set');
  assert.deepEqual(initial.journeys.map(j => j.id), ['idea-to-shortlist', 'first-learning-board', 'tutorial-to-board']);
  const changed = { ...initial.journeys[0].data, successCriteria: 'The visitor can explain their chosen trade-off.' };
  const savedResponse = await f.app.request('/api/journeys/idea-to-shortlist', { method: 'POST', headers, body: JSON.stringify({ expectedVersion: initial.version, reviewer: '', data: changed }) });
  assert.equal(savedResponse.status, 200);
  const reopened = await createApp(new ReviewStore(f)).request('/api/journeys');
  const result = await reopened.json() as Result;
  assert.equal(result.journeys[0].data.successCriteria, changed.successCriteria);
  assert.equal(result.journeys.length, 3);
  for (const [file, content] of Object.entries(f.originals)) assert.equal(await readFile(join(f.dataRoot, file), 'utf8'), content);
});

test('pasted tutorial text survives save and reopen exactly as an example input', async () => {
  const f = await fixture();
  const response = await f.app.request('/api/journeys');
  assert.equal(response.status, 200);
  const initial = await response.json() as Result;
  const tutorial = initial.journeys.find(j => j.id === 'tutorial-to-board')!;
  assert.equal(tutorial.inputKind, 'tutorial_text');
  const tutorialText = 'My tutorial\n\nBoard: Pico W\n  Keep this indentation.\n<example>plain pasted text</example>\n';
  const saved = await f.app.request('/api/journeys/tutorial-to-board', { method: 'POST', headers, body: JSON.stringify({ expectedVersion: initial.version, reviewer: '', data: { ...tutorial.data, tutorialText } }) });
  assert.equal(saved.status, 200);
  await writeFile(join(f.projectRoot, 'review-studio/journeys.seed.json'), JSON.stringify({ journeys: [], researchBasis: [] }));
  const reopened = await createApp(new ReviewStore(f)).request('/api/journeys');
  const result = await reopened.json() as Result;
  assert.equal(result.journeys.find(j => j.id === 'tutorial-to-board')!.data.tutorialText, tutorialText);
  assert.equal(result.journeys.length, 3);
});

