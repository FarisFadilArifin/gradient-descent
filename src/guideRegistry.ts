import { visionGuides } from './guideVision'
import { sequenceGuides } from './guideSequence'
import { appliedGuides } from './guideApplied'
import type { Guide } from './guideSpec'

// GRU has a custom walkthrough with two coupled gates and a shared memory.
export const guides: Record<string, Guide> = { ...visionGuides, ...sequenceGuides, ...appliedGuides }
