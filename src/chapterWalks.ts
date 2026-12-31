import { scratchReview } from './scratchReview'
import type { Guide } from './guideSpec'
import { basicWalks } from './walkBasics'
import { appliedWalks } from './walkApplied'
import { neuralWalks } from './walkNeural'
import { visionWalks } from './walkVision'
import { extraWalks } from './walkExtras'
import { filterWalks, type FilterWalk } from './walkFilters'
import { foundationWalks } from './foundationWalks'
import { gradientWalk } from './gradientWalk'
import { researchLessons } from './researchLessons'

export const chapterWalks: Record<string, Guide | FilterWalk> = {
  ...foundationWalks,
  'network-from-scratch': scratchReview,
  'vanishing-gradients': gradientWalk,
  ...Object.fromEntries(researchLessons.map((l) => [l.id, l.guide])),
  ...basicWalks,
  ...appliedWalks,
  ...neuralWalks,
  ...visionWalks,
  ...extraWalks,
  ...filterWalks,
}
