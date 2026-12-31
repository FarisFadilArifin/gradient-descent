import { modules } from './path.ts'
import { researchLessons, byResearchId } from './researchLessons.ts'
import { startIds } from './startPath.ts'
import { lessons } from './course.ts'

export const flowChapter = {
  id: 'vanishing-gradients',
  after: 'backpropagation',
  title: 'Vanishing and exploding gradients',
  subtitle: 'Why can the last layer learn while the first layer barely changes?',
}

export const scratchChapter = {
  id: 'network-from-scratch',
  after: 'optimizers',
  title: 'Build a neural network from scratch',
  subtitle:
    'Teach two switches to control a lamp using nine numbers, a little calculus and plain Python.',
}

// The diagnostic has its own live training lab. Keep the numbered workshop
// and exported PyTorch notebook manifests tied to their original lessons.
export const supplements = [flowChapter, ...researchLessons, scratchChapter]
export const supplementById = new Map(supplements.map((s) => [s.id, s]))
export const readingModules = modules.map((m) => ({
  ...m,
  ids: m.ids.flatMap((id) => [id, ...supplements.filter((s) => s.after === id).map((s) => s.id)]),
}))
export const order = [...startIds, ...readingModules.flatMap((m) => m.ids)]
export const researchTrack = order.flatMap((id) => byResearchId.get(id) ?? [])
// The standard lab's progress lookup uses the original lesson index.
export const quizIds = [...lessons.map((l) => l.id), ...startIds, ...supplements.map((s) => s.id)]

export const chapterNumbers: Record<string, string> = {
  ...Object.fromEntries(startIds.map((id, i) => [id, '0.' + (i + 1)])),
  ...Object.fromEntries(
    readingModules.flatMap((m, i) => m.ids.map((slug, j) => [slug, i + 1 + '.' + (j + 1)])),
  ),
}
