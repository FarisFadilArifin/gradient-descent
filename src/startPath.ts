// Keep the introductory series separate from numbered modules so existing
// project addresses, lab state and chapter references remain stable.
export const startPath = [
  {
    id: 'first-lab',
    title: 'How machines learn',
    short: 'Learn a rule',
    terms: 'apples first model labels prediction',
  },
  {
    id: 'features-labels',
    title: 'Features and labels',
    short: 'Choose inputs',
    terms: 'café queue target data leakage feature prediction time',
  },
  {
    id: 'learning-from-error',
    title: 'Learning from mistakes',
    short: 'Measure error',
    terms: 'café wait prediction loss weight parameter squared error',
  },
  {
    id: 'honest-splits',
    title: 'Training, validation and testing',
    short: 'Test fairly',
    terms: 'café unseen data generalization train test split holdout overfitting',
  },
]
export const startIds = startPath.map((item) => item.id)
export const starterById = (id: string) => startPath.find((item) => item.id === id)
