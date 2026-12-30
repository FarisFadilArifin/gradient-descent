import type { Guide, Question } from './guideSpec'

export type ResearchLesson = {
  id: string
  after: string
  title: string
  subtitle: string
  terms: string[]
  guide: Guide
  review: string[]
  math: { title: string; explanation: string; formula: string; takeaway: string }
  experiment: string
  python: string
  output: string
  check: Question
  research: {
    question: string
    method: string
    limitation: string
    papers: [title: string, url: string][]
  }
}
