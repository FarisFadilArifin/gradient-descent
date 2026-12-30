import type { Probe } from './ModelResearchSpec.ts'
import { visionResearch } from './ModelResearchVision.ts'
import { sequenceResearch } from './ModelResearchSequence.ts'
import { otherResearch } from './ModelResearchOther.ts'
export const modelResearch: Record<string, Probe> = {
  ...visionResearch,
  ...sequenceResearch,
  ...otherResearch,
}
