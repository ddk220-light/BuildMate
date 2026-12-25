import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import type { Actor } from '../shared/types.ts';
import type { BuyingJob, JobSaveRequest, JobsWorkspace } from '../shared/jobs.ts';
import { ReviewError } from './store.ts';

const saveSchema = z.object({
  expectedVersion: z.number().int().positive(), reviewer: z.string(),
  data: z.object({
    title: z.string().trim().min(1, 'Enter a job name.'), situation: z.string(), motivation: z.string(), outcome: z.string(),
    currentTools: z.array(z.object({ name: z.string(), usage: z.string(), friction: z.string(), url: z.string() })),
    buildmateRole: z.string(), switchRequirement: z.string(), purchaseOutcome: z.string(), notes: z.string(),
  }),
});
const decode = (text: string) => JSON.parse(text.replace(/^\uFEFF/, ''));

export class JobStore {
  private readonly dataRoot: string;
  private readonly seedPath: string;
  private queue: Promise<unknown> = Promise.resolve();
  constructor(options: { projectRoot: string; dataRoot: string }) {
    this.dataRoot = options.dataRoot;
    this.seedPath = join(options.projectRoot, 'review-studio/jobs.seed.json');
  }
  private serialize<T>(operation: () => Promise<T>): Promise<T> {
    const run = this.queue.then(operation);
    this.queue = run.catch(() => undefined);
    return run;
  }
  private async read(): Promise<JobsWorkspace> {
    return decode(await readFile(join(this.dataRoot, 'jobs.json'), 'utf8')) as JobsWorkspace;
  }
  private async persist(workspace: JobsWorkspace) {
    await mkdir(this.dataRoot, { recursive: true });
    const path = join(this.dataRoot, 'jobs.json');
    const temporary = `${path}.${randomUUID()}.tmp`;
    await writeFile(temporary, `${JSON.stringify(workspace, null, 2)}\n`, 'utf8');
    await rename(temporary, path);
  }
  async getWorkspace(): Promise<JobsWorkspace> {
    return this.serialize(async () => {
      try { return await this.read(); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
      const seed = decode(await readFile(this.seedPath, 'utf8')) as {
        jobs: Pick<BuyingJob, 'id' | 'personaId' | 'data' | 'evidenceIds'>[];
        sources: JobsWorkspace['sources'];
      };
      const now = new Date().toISOString();
      const workspace: JobsWorkspace = {
        version: 1, status: 'research_informed_drafts', sources: seed.sources,
        jobs: seed.jobs.map(job => ({ ...job, createdAt: now, updatedAt: now, updatedBy: { name: 'BuildMate JTBD research', identity: 'agent' } })),
      };
      await this.persist(workspace);
      return workspace;
    });
  }
  async update(id: string, input: JobSaveRequest, actor?: Actor): Promise<JobsWorkspace> {
    const request = saveSchema.parse(input);
    return this.serialize(async () => {
      const workspace = await this.read();
      if (workspace.version !== request.expectedVersion) throw new ReviewError('Jobs changed in another tab. Refresh before saving; keep your draft.', 409);
      const job = workspace.jobs.find(item => item.id === id);
      if (!job) throw new ReviewError('Job not found.', 404);
      job.data = request.data;
      job.updatedAt = new Date().toISOString();
      job.updatedBy = actor ? { ...actor, name: actor.name.trim() || 'Local editor' } : { name: request.reviewer.trim() || 'Local editor', identity: 'local' };
      workspace.version += 1;
      await this.persist(workspace);
      return workspace;
    });
  }
}
