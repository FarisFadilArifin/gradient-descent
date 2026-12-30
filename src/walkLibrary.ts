import { foundationSpecs } from './walkFoundations.ts'
import { networkSpecs } from './walkNetworks.ts'
import { appliedSpecs } from './walkAppliedExamples.ts'
import { visionSpecs } from './walkVisionExamples.ts'
import { modelSpecs } from './walkModels.ts'

export const specs = {
  ...foundationSpecs,
  ...networkSpecs,
  ...appliedSpecs,
  ...visionSpecs,
  ...modelSpecs,
}
