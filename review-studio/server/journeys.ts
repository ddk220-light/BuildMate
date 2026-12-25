import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import type { Actor } from '../shared/types.ts';
import type { Journey, JourneySaveRequest, JourneysWorkspace } from '../shared/journeys.ts';
import { ReviewError } from './store.ts';

const saveSchema = z.object({
  expectedVersion: z.number().int().positive(), reviewer: z.string(),
  data: z.object({
    title: z.string().trim().min(1, 'Enter a journey name.'), summary: z.string(),
    personaIds: z.array(z.string()), startingPoint: z.string(), exampleRequest: z.string(),
    inputGuidance: z.string(), decision: z.string(), optionalQuestion: z.string(),
    comparisonCriteria: z.array(z.string()), successCriteria: z.string(),
    refinementExample: z.string(), tutorialText: z.string(),
  }),
});
const decode = (text: string) => JSON.parse(text.replace(/^\uFEFF/, ''));

export class JourneyStore {
  private readonly dataRoot: string;
  private readonly seedPath: string;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(options: { projectRoot: string; dataRoot: string }) {
    this.dataRoot = options.dataRoot;
    this.seedPath = join(options.projectRoot, 'review-studio/journeys.seed.json');
  }

  private serialize<T>(operation: () => Promise<T>): Promise<T> {
    const run = this.queue.then(operation);
    this.queue = run.catch(() => undefined);
    return run;
  }

  private async read(): Promise<JourneysWorkspace> {
    return decode(await readFile(join(this.dataRoot, 'journeys.json'), 'utf8')) as JourneysWorkspace;
  }

  private async persist(workspace: JourneysWorkspace) {
    await mkdir(this.dataRoot, { recursive: true });
    const path = join(this.dataRoot, 'journeys.json');
    const temporary = `${path}.${randomUUID()}.tmp`;
    await writeFile(temporary, `${JSON.stringify(workspace, null, 2)}\n`, 'utf8');
    await rename(temporary, path);
  }

  async getWorkspace(): Promise<JourneysWorkspace> {
    return this.serialize(async () => {
      try { return await this.read(); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
      const seed = decode(await readFile(this.seedPath, 'utf8')) as {
        journeys: Pick<Journey, 'id' | 'icon' | 'inputKind' | 'data'>[];
        researchBasis: JourneysWorkspace['researchBasis'];
      };
      const now = new Date().toISOString();
      const workspace: JourneysWorkspace = {
        version: 1, status: 'agreed_starting_set', researchBasis: seed.researchBasis,
        journeys: seed.journeys.map(journey => ({
          ...journey, createdAt: now, updatedAt: now,
          updatedBy: { name: 'BuildMate agreed journeys', identity: 'agent' },
        })),
      };
      await this.persist(workspace);
      return workspace;
    });
  }

  async update(id: string, input: JourneySaveRequest, actor?: Actor): Promise<JourneysWorkspace> {
    const request = saveSchema.parse(input);
    return this.serialize(async () => {
      const workspace = await this.read();
      if (workspace.version !== request.expectedVersion) throw new ReviewError('Journeys changed in another tab. Refresh before saving; keep your draft.', 409);
      const journey = workspace.journeys.find(item => item.id === id);
      if (!journey) throw new ReviewError('Journey not found.', 404);
      journey.data = request.data;
      journey.updatedAt = new Date().toISOString();
      journey.updatedBy = actor
        ? { ...actor, name: actor.name.trim() || 'Local editor' }
        : { name: request.reviewer.trim() || 'Local editor', identity: 'local' };
      workspace.version += 1;
      await this.persist(workspace);
      return workspace;
    });
  }
}

