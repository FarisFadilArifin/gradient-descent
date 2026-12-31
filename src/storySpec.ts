// The path follows the opening example. The transfer uses the same idea in a different setting.
export type Story = {
  question: string
  answer: string
  other: string
  why: string
  // The named walkthrough step that demonstrates the middle action.
  focus: string
  path: [start: string, change: string, outcome: string]
  transfer: [prompt: string, explanation: string]
}
