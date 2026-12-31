import { lessons } from './course'
import { visuals } from './visuals'
import { architectures } from './architectures'
import { studies } from './caseCatalog'
import { modules } from './path'
import { startPath } from './startPath'
import { flowChapter, scratchChapter } from './readingOrder'
import { researchLessons } from './researchLessons'

type Topic = { title: string; kind: string; guide?: string }
const topics = new Map<string, Topic>()
function addGuide(id: string, title: string, kind: string) {
  topics.set(id, { title, kind, guide: id })
}
for (const chapter of startPath) addGuide(chapter.id, chapter.title, 'Fundamentals')
for (const lesson of lessons) addGuide(lesson.id, lesson.title, 'Chapter')
addGuide(scratchChapter.id, scratchChapter.title, 'Chapter')
addGuide(flowChapter.id, flowChapter.title, 'Chapter')
for (const lesson of researchLessons) addGuide(lesson.id, lesson.title, 'Research')
for (const visual of visuals) addGuide('visual-' + visual.id, visual.title, 'Visual lesson')
for (const model of architectures) addGuide('model-' + model.id, model.title, 'Architecture')
for (const study of studies) topics.set('case-' + study.id, { title: study.title, kind: 'Experiment' })
for (const id of modules[5].ids) {
  const lesson = topics.get(id)!
  topics.set('torch-' + id, { ...lesson, kind: 'PyTorch', title: lesson.title + ' in PyTorch' })
}
topics.set('wing-study', { title: 'How machines see a butterfly', kind: 'Visual study' })
modules.forEach((m, i) => topics.set('project-' + (i + 1), { title: m.project, kind: 'Project' }))
export function studyTopic(id: string) {
  return topics.get(id)
}
export function recentTopics(ids: string[], id: string) {
  return [id, ...ids.filter((x) => x !== id && topics.has(x))].slice(0, 12)
}
export function reviewTopics(ids: string[]) {
  return [...new Set(ids.map((id) => topics.get(id)?.guide).filter((id): id is string => !!id))]
}
