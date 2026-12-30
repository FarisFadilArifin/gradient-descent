import { researchBasics } from './researchBasics.ts'
import { researchNetworks } from './researchNetworks.ts'
import { researchPractice } from './researchPractice.ts'
import { researchMethods } from './researchMethods.ts'
import { researchVisionSearch } from './researchVisionSearch.ts'
import { researchData } from './researchData.ts'

export const researchLessons = [
  ...researchMethods,
  ...researchBasics,
  ...researchNetworks,
  ...researchPractice,
  ...researchVisionSearch,
  ...researchData,
]
export const byResearchId = new Map(researchLessons.map((item) => [item.id, item]))
