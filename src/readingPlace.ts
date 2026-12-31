import { createContext } from 'react'
import { recall, remember, readSetting } from './memory'
import { flowChapter, quizIds, scratchChapter } from './readingOrder'
import { byResearchId } from './researchLessons'

export const ChapterLocation = createContext('')

export const sections = {
  top: 'Guided example',
  recap: 'Recap',
  recall: 'Quick check',
  'code-walk': 'Trace code',
  decide: 'When to use it',
  diagnose: 'Diagnose a failure',
  defend: 'Defend your decision',
  worked: 'Practice',
  prediction: 'Predict the next word',
  progress: 'Chapter check',
  'visual-check': 'Check this example',
  stability: '3D training lab',
  math: 'Math',
  cache: 'Reuse earlier work',
  code: 'Run Python',
  'train-network': 'Train the network',
  trace: 'Run Python',
  diagnosis: 'Debug the model',
  study: 'Research',
  challenge: 'Challenge',
  'gradient-probe': 'Debug gradients',
  mechanism: 'Experiment',
  'model-research': 'Research',
  puzzle: 'One step further',
  'key-terms': 'Key terms',
  'related-examples': 'Related lessons',
} as const
export type Section = keyof typeof sections

const scratchSections: Partial<Record<Section, string>> = {
  math: 'Why two neurons?',
  worked: 'Practice by hand',
  code: 'Write a neuron',
  study: 'Check gradients',
}

export function sectionTitle(address: string, id: Section) {
  if (address === scratchChapter.id) return scratchSections[id] ?? sections[id]
  if (address === flowChapter.id && id === 'worked') return 'Live training lab'
  if (
    (id === 'worked' && byResearchId.has(address)) ||
    (id === 'challenge' && address === flowChapter.id)
  )
    return 'Chapter check'
  return sections[id]
}

export function savePlace(address: string, id: Section) {
  if (address && recall<string>('section-' + address, '') !== id) remember('section-' + address, id)
}

// Continue links can open a specific part of a lesson. Ordinary course links
// always start at the introduction. Never treat a review-card date as a pass.
export function readingPlace(id: string) {
  const href = '#' + id
  if (quizIds.includes(id)) {
    if (readSetting('quiz-' + id) === 'yes') return { href, caption: 'Completed' }
    if (readSetting('knowledge-' + id) === 'yes')
      return { href: href + '/diagnose', caption: 'Quiz passed · Review the case' }
    if (readSetting('reviewed-' + id) === 'yes') {
      const check = id === flowChapter.id ? 'challenge' : byResearchId.has(id) ? 'worked' : 'progress'
      return { href: href + '/' + check, caption: 'Case reviewed · Take the quiz' }
    }
  }
  const section = recall<string>('section-' + id, '')
  if (typeof section === 'string' && section && section !== 'top' && Object.hasOwn(sections, section)) {
    const title = sectionTitle(id, section as Section)
    return { href: href + '/' + section, caption: title }
  }
  return { href, caption: '' }
}
