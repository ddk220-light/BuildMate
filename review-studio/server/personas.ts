import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import type { Persona, PersonaData, PersonaSaveRequest, PersonasWorkspace } from '../shared/personas.ts';
import type { Actor } from '../shared/types.ts';
import { ReviewError } from './store.ts';

const saveSchema = z.object({
  expectedVersion: z.number().int().positive(), reviewer: z.string(),
  data: z.object({
    icon: z.string(), name: z.string().trim().min(1, 'Enter a name.'), role: z.string().trim().min(1, 'Enter a role.'),
    background: z.string(), interests: z.array(z.string()), goal: z.string(), constraints: z.string(),
    interactionStyle: z.string(), keepEngaged: z.string(), exampleQuestion: z.string(),
  }),
});
const decode = (text: string) => JSON.parse(text.replace(/^\uFEFF/, ''));

export class PersonaStore {
  private readonly dataRoot: string;
  private readonly seedPath: string;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(options: { projectRoot: string; dataRoot: string }) {
    this.dataRoot = options.dataRoot;
    this.seedPath = join(options.projectRoot, 'review-studio/personas.seed.json');
  }

  private serialize<T>(operation: () => Promise<T>): Promise<T> {
    const run = this.queue.then(operation);
    this.queue = run.catch(() => undefined);
    return run;
  }

  private async read(): Promise<PersonasWorkspace> {
    return decode(await readFile(join(this.dataRoot, 'personas.json'), 'utf8')) as PersonasWorkspace;
  }

  private async persist(workspace: PersonasWorkspace) {
    await mkdir(this.dataRoot, { recursive: true });
    const path = join(this.dataRoot, 'personas.json');
    const temporary = `${path}.${randomUUID()}.tmp`;
    await writeFile(temporary, `${JSON.stringify(workspace, null, 2)}\n`, 'utf8');
    await rename(temporary, path);
  }

  async getWorkspace(): Promise<PersonasWorkspace> {
    return this.serialize(async () => {
      try { return await this.read(); }
      catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
      const seed = decode(await readFile(this.seedPath, 'utf8')) as { personas: { id: string; data: PersonaData }[]; researchBasis: PersonasWorkspace['researchBasis'] };
      const now = new Date().toISOString();
      const workspace: PersonasWorkspace = {
        version: 1, status: 'draft_assumptions', researchBasis: seed.researchBasis,
        personas: seed.personas.map(persona => ({ ...persona, createdAt: now, updatedAt: now, updatedBy: { name: 'BuildMate draft', identity: 'agent' } })),
      };
      await this.persist(workspace);
      return workspace;
    });
  }

  async create(request: PersonaSaveRequest, actor?: Actor): Promise<PersonasWorkspace> {
    return this.save(null, request, actor);
  }

  async update(id: string, request: PersonaSaveRequest, actor?: Actor): Promise<PersonasWorkspace> {
    return this.save(id, request, actor);
  }

  private async save(id: string | null, input: PersonaSaveRequest, actor?: Actor): Promise<PersonasWorkspace> {
    const request = saveSchema.parse(input);
    return this.serialize(async () => {
      const workspace = await this.read();
      if (workspace.version !== request.expectedVersion) throw new ReviewError('Personas changed in another tab. Refresh before saving; keep your draft.', 409);
      const existing = id ? workspace.personas.find(persona => persona.id === id) : undefined;
      if (id && !existing) throw new ReviewError('Persona not found.', 404);
      const now = new Date().toISOString();
      const updatedBy: Actor = actor
        ? { ...actor, name: actor.name.trim() || 'Local editor' }
        : { name: request.reviewer.trim() || 'Local editor', identity: 'local' };
      const persona: Persona = { id: existing?.id || randomUUID(), data: request.data, createdAt: existing?.createdAt || now, updatedAt: now, updatedBy };
      if (existing) workspace.personas[workspace.personas.indexOf(existing)] = persona;
      else workspace.personas.push(persona);
      workspace.version += 1;
      await this.persist(workspace);
      return workspace;
    });
  }
}
