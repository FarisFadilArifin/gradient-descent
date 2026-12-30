import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useReducedMotion } from './motion'
import { SpatialStage } from './SpatialStage'
import { GuideScene } from './ModelGuide'
import { chapterWalks } from './chapterWalks'
import { guides } from './guideRegistry'
import { drawGruStep } from './GruGuide'
import { worldScene } from './world'
import { monarchEdges } from './monarchEdges'
import { useWingScene } from './wingScenes'
import { Studio } from './sceneKit'
import { visuals } from './visuals'
import { reviewSteps } from './reviewSteps'

// A separate, read-only walkthrough keeps hints from changing the student's saved example.
export default function VisualHint({ id, position }: { id: string; position: number }) {
  const guide = id.startsWith('model-') ? guides[id.slice(6)] : chapterWalks[id]
  const [index, show] = useState(() =>
    guide && 'steps' in guide
      ? Math.max(
          0,
          guide.steps.findIndex((step) => step.tab === reviewSteps[id]?.[position]),
        )
      : 0,
  )
  const active = !useReducedMotion()
  const topic = id === 'visual-dilation' ? 0 : id === 'visual-depthwise' ? 1 : -1
  const wing = useWingScene(topic)
  if (wing) {
    const value = topic === 0 ? (position === 0 ? 3 : 2) : 8
    const note =
      topic === 0
        ? 'Count the highlighted pixels, then look at the gaps between them.'
        : 'Follow one color from the wing to its edge map.'
    return (
      <SpatialStage
        active={active}
        compactScene
        height={458}
        label={note}
        draw={(v) =>
          wing(
            new Studio(
              v,
              topic === 0 ? 0 : 1,
              value,
              visuals[topic].frames.map((f) => String(f[1])),
              active ? v.time % 2.8 : 2,
            ),
          )
        }
      >
        {note}
      </SpatialStage>
    )
  }
  if (id === 'convolution')
    return (
      <SpatialStage
        active={active}
        compactScene
        height={402}
        label="The same filter compares the two sides of each patch of the wing."
        draw={monarchEdges}
      >
        Edge detection
      </SpatialStage>
    )
  if (id === 'model-gru') {
    const step = position === 1 ? 2 : 1
    return (
      <SpatialStage
        active={active}
        compactScene
        height={420}
        label={
          step === 1
            ? 'The previous state feeds a proposal.'
            : 'Two paths carry old and new information to the output.'
        }
        draw={(v) => worldScene(v, (g) => drawGruStep(g, step, 0.8, -0.4, 'learned'), -0.08, 0.25)}
      >
        GRU memory
      </SpatialStage>
    )
  }
  if (!guide || !('steps' in guide)) return null
  const n = guide.steps.length
  return (
    <>
      <div className="hintNav">
        <button aria-label="Previous visual" disabled={!index} onClick={() => show(index - 1)}>
          <ChevronLeft size={17} />
        </button>
        <span aria-live="polite">{guide.steps[index].title}</span>
        <button aria-label="Next visual" disabled={index === n - 1} onClick={() => show(index + 1)}>
          <ChevronRight size={17} />
        </button>
      </div>
      <GuideScene guide={guide} index={index} blocked={false} />
    </>
  )
}
