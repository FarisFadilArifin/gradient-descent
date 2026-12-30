import foundations from './tracesFoundations.ts'
import models from './tracesModels.ts'
import networks from './tracesNetworks.ts'
import projects from './tracesProjects.ts'
import type { Trace } from './traceSpec.ts'
export const traces: Record<string, Trace> = { ...foundations, ...models, ...networks, ...projects }
