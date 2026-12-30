import { mountain } from './mountain'
import { type View } from './SpatialStage'
import { Studio } from './sceneKit'
import { drawApplication } from './practiceAppliedScenes'
import { drawFoundation } from './practiceFoundationScenes'
import { drawNetwork } from './practiceNetworkScenes'
import { foundationLessons } from './practiceFoundations'
import { networkLessons } from './practiceNetworks'
import type { GuidedPractice } from './guidedPractice'

export function paintPractice(
  view: View,
  slug: string,
  x: number,
  a: number,
  b: number,
  lesson: GuidedPractice,
) {
  if (slug === 'gradient-descent') return mountain(view, 1, x)
  const g = new Studio(view, 0, x, lesson.labels, view.time)
  if (slug === 'first-lab' || Object.hasOwn(foundationLessons, slug)) drawFoundation(g, slug, x, a, b)
  else if (Object.hasOwn(networkLessons, slug)) drawNetwork(g, slug, x, a, b)
  else drawApplication(g, slug, x, a, b)
}
