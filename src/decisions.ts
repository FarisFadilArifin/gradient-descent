import { basics } from './decisionsBasics.ts'
import { deep } from './decisionsDeep.ts'
import { applied } from './decisionsApplied.ts'
import { models } from './decisionsModels.ts'
import type { Decision } from './decisionSpec.ts'

export const decisions: Record<string, Decision> = { ...basics, ...deep, ...applied, ...models }
