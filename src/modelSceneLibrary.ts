import type { Model, World, LessonScene } from './modelSceneKit'
import { visionScenes } from './modelSceneVision'
import { sequenceScenes } from './modelSceneSequence'
import { otherScenes } from './modelSceneOther'

export const modelScenes: Record<string, LessonScene> = {
  ...visionScenes,
  ...sequenceScenes,
  ...otherScenes,
}

export function drawArchitecture(g: World, model: Model, x: number) {
  const [a, b] = model.values(x)
  modelScenes[model.id](g, x, a, b)
}
