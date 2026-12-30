import type { View } from './SpatialStage'
import type { World } from './world'
export type Stage = {
  tab: string
  title: string
  note: string | ((x: number, values: number[]) => string)
  control?: [label: string, min: number, max: number, step: number, initial: number]
  view?: [yaw: number, pitch: number]
  height?: number
} & (
  | { draw: (g: World, x: number, values: number[]) => void; render?: never }
  | { render: (view: View, x: number, values: number[]) => void; draw?: never }
)
export type Question = [prompt: string, correct: string, distractor: string, explanation: string]
export type Guide = {
  intro: string
  steps: Stage[]
  recall: Question[]
}
