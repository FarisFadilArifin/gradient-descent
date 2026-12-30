import { type Architecture } from './architectureSpec.ts'
import { visionModels } from './architectureVision.ts'
import { sequenceModels } from './architectureSequence.ts'
import { otherModels } from './architectureOther.ts'

export type { Architecture }
export const architectures: Architecture[] = [...visionModels, ...sequenceModels, ...otherModels]
