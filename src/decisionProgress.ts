import { createContext, useState } from 'react'
import { readSetting, writeSetting } from './memory'
import { quizIds } from './readingOrder'

export const DecisionProgress = createContext({
  checked: false,
  reviewed: false,
  completed: false,
  review: () => {},
})

// Old passes remain valid. Record the two new parts independently so the
// learner can take the quiz in the lab or reader, before or after the case.
export function useChapterProgress(id: string) {
  const [complete, save] = useState(() => quizIds.map((s) => readSetting('quiz-' + s) === 'yes'))
  const completed = !!complete[quizIds.indexOf(id)]
  const checked = completed || readSetting('knowledge-' + id) === 'yes'
  const reviewed = readSetting('reviewed-' + id) === 'yes'
  function mark(part: 'knowledge' | 'reviewed') {
    writeSetting(part + '-' + id, 'yes')
    const done = quizIds.includes(id) && (part === 'knowledge' ? reviewed : checked)
    if (done) writeSetting('quiz-' + id, 'yes')
    save((previous) => previous.map((value, i) => value || (done && quizIds[i] === id)))
  }
  return {
    complete,
    pass: () => mark('knowledge'),
    progress: { checked, reviewed, completed, review: () => mark('reviewed') },
  }
}
