import { SizedText } from './SizedText'
import { useLabState } from './Lab'
import { ModelFlow } from './Flows'
import { useContext, useEffect, useMemo, useRef } from 'react'
import { Course, Lab, Stats, Choice, Slider, Formula, usePlay, num } from './Lab'
import { checkpoint, infer, measure, lowIndex } from './vision'
import { lessons } from './course'
import { Reader } from './Reader'
type MapInfo = [string, number[], 'gray' | 'heat' | 'mask' | 'errors' | 'feature']
const colors = [
  [18, 28, 55],
  [62, 67, 172],
  [22, 153, 186],
  [108, 232, 190],
  [255, 225, 114],
]
const errorColors = [
  [16, 25, 43],
  [73, 220, 187],
  [252, 148, 76],
  [192, 131, 248],
]
function planeColor(value: number) {
  const v = Math.min(3.9999, Math.max(0, value * 4)),
    i = Math.floor(v)
  return colors[i].map((a, j) => a + (colors[i + 1][j] - a) * (v - i))
}
export function Plane({
  info,
  pixel,
  setPixel,
  scale,
}: {
  info: MapInfo
  pixel?: number
  setPixel?: (i: number) => void
  scale?: number
}) {
  const [title, data, kind] = info,
    side = Math.sqrt(data.length)
  const ref = useRef<HTMLCanvasElement>(null)
  const index = side === 32 ? pixel : lowIndex(pixel ?? 0)
  useEffect(() => {
    const context = ref.current!.getContext('2d')!
    const frame = context.createImageData(side, side),
      max = scale ?? Math.max(...data, 1e-6)
    data.forEach((value, i) => {
      const rgb =
        kind === 'gray'
          ? [value, value, value]
          : kind === 'errors'
            ? errorColors[value]
            : kind === 'mask'
              ? errorColors[value]
              : planeColor(kind === 'feature' ? value / max : value)
      frame.data.set([...rgb, 255], i * 4)
    })
    context.putImageData(frame, 0, 0)
  }, [data, side, kind, scale])
  return (
    <div className="plane" key={title}>
      <div className="pixelMap">
        <canvas
          width={side}
          height={side}
          ref={ref}
          role="img"
          aria-label={title + ' ' + side + ' by ' + side}
          onPointerDown={(e) => {
            if (!setPixel) return
            const rect = e.currentTarget.getBoundingClientRect()
            const x = Math.min(31, Math.max(0, Math.floor(((e.clientX - rect.left) * 32) / rect.width))),
              y = Math.min(31, Math.max(0, Math.floor(((e.clientY - rect.top) * 32) / rect.height)))
            setPixel(y * 32 + x)
          }}
        />
        {pixel !== undefined && index !== undefined && (
          <i
            style={{
              left: (((index % side) + 0.5) * 100) / side + '%',
              top: ((Math.floor(index / side) + 0.5) * 100) / side + '%',
            }}
          />
        )}
      </div>
      <b>{title}</b>
      {pixel !== undefined && index !== undefined && (
        <small>
          {side} × {side} ·{' '}
          {kind === 'errors'
            ? ['TN', 'TP', 'FP', 'FN'][data[index]]
            : num(data[index], kind === 'gray' || kind === 'mask' ? 0 : 3)}
        </small>
      )}
    </div>
  )
}

const stages = ['cbam', 'unet', 'channel-attention', 'spatial-attention', 'segmentation-training']
const f = (x: number) => num(x, 3)
export function VisionLab() {
  const { id } = useContext(Course),
    data = lessons[id],
    stage = stages.indexOf(data.id)
  const [example, select] = useLabState('example', 0),
    [channel, choose] = useLabState('channel', 2),
    [pixel, probe] = useLabState('pixel', 16 * 32 + 16),
    [cut, setCut] = useLabState('cut', 50),
    [mode, model] = useLabState('mode', 0)
  const scene = checkpoint.scenes[example]
  const result = useMemo(
    () => infer(scene.image, (['cbam', 'plain', 'bypass'] as const)[mode]),
    [scene, mode],
  )
  const score = measure(result.prob, scene.mask, cut / 100)
  const i = lowIndex(pixel),
    gate = result.gates[i],
    weight = result.channels[channel]
  const input: MapInfo = ['Input', scene.image, 'gray'],
    target: MapInfo = ['Target', scene.mask, 'mask'],
    output: MapInfo = ['Probability', result.prob, 'heat'],
    pred: MapInfo = ['Prediction', score.mask, 'mask'],
    errors: MapInfo = ['Errors', score.errors, 'errors']
  const low: MapInfo = ['Bridge ' + (channel + 1), result.low[channel], 'feature'],
    refined: MapInfo = ['Channel gate × F', result.refined[channel], 'feature'],
    spatial: MapInfo = ['Spatial gate', result.gates, 'heat'],
    gated: MapInfo = ['Refined map', result.gated[channel], 'feature']
  const views: MapInfo[][] = [
    [input, output, pred],
    [input, ['Skip ' + ((channel % 4) + 1), result.skip[channel % 4], 'feature'], low],
    [low, refined, gated],
    [['Mean', result.spatialAvg, 'feature'], ['Maximum', result.spatialMax, 'feature'], spatial],
    [target, pred, errors],
  ]
  const pipeline: MapInfo[] = [
    input,
    ['Encoder', result.skip[channel % 4], 'feature'],
    low,
    refined,
    spatial,
    ['Decoder', result.decoded[channel], 'feature'],
    output,
    pred,
  ]
  const [cursor, advance] = useLabState('cursor', -1)
  const player = usePlay(() => advance((v) => Math.min(7, v + 1)), cursor === 7, 1450)
  const displayed: MapInfo[] =
    cursor < 0
      ? views[stage]
      : [cursor === 0 ? target : input, pipeline[cursor], cursor === 0 ? pred : target]
  const explanation = [
    'The image is normalized to [0, 1]. The reference mask is held out of inference.',
    'Four learned filters map the grayscale image to four full-size feature maps. One copy goes directly to the decoder.',
    'The encoder pools 32 × 32 features into a 16 × 16 grid with eight channels.',
    'Two pooled vectors pass through the same MLP. One weight multiplies the selected channel.',
    'Two spatial descriptors yield a 16 × 16 gate. Each multiplier is shared across all eight channels.',
    'The decoder joins upsampled features to the skip tensor. A 3 × 3 convolution produces eight maps.',
    'A 1 × 1 head turns those eight values into one logit per pixel. Sigmoid converts it into a score.',
    'The cutoff turns the probability field into a binary prediction. Compare its edge to the target.',
  ]
  function stop() {
    player.waitForInput()
    advance(-1)
  }
  function reset() {
    stop()
    select(0)
    choose(2)
    probe(528)
    setCut(50)
    model(0)
  }
  const mapChange = (v: number) => {
    stop()
    choose(v)
  }
  const [x, y] = [pixel % 32, Math.floor(pixel / 32)]
  const what =
    stage === 2
      ? 'Channel ' +
        (channel + 1) +
        ' averages ' +
        f(result.avg[channel]) +
        ' and peaks at ' +
        f(result.max[channel]) +
        '. The shared MLP turns both descriptors into a gate of ' +
        f(weight) +
        '.'
      : stage === 3
        ? 'At this bridge cell, the spatial multiplier is ' +
          f(gate) +
          '. Feature ' +
          (channel + 1) +
          ' changes from ' +
          f(result.refined[channel][i]) +
          ' to ' +
          f(result.gated[channel][i]) +
          '.'
        : stage === 1
          ? 'This pixel gets fine detail from the skip and wider context from bridge cell (' +
            (i % 16) +
            ', ' +
            Math.floor(i / 16) +
            '). The decoder joins 8 + 4 channels.'
          : 'At (' +
            x +
            ', ' +
            y +
            '), sigmoid(' +
            f(result.logits[pixel]) +
            ') = ' +
            f(result.prob[pixel]) +
            '. The cutoff labels it ' +
            (score.mask[pixel] ? 'part' : 'background') +
            '. The target is ' +
            (scene.mask[pixel] ? 'part.' : 'background.')
  const channelLine = (
    <div className="channelLine">
      {result.channels.map((v, j) => (
        <button
          key={j}
          aria-label={'Channel ' + (j + 1)}
          aria-pressed={channel === j}
          onClick={() => mapChange(j)}
        >
          <small>C{j + 1}</small>
          <i>
            <span style={{ width: 100 * v + '%' }} />
          </i>
          {num(v, 2)}
        </button>
      ))}
    </div>
  )
  function walkthrough(s: number) {
    const skip: MapInfo = ['Skip ' + ((channel % 4) + 1), result.skip[channel % 4], 'feature']
    const decoded: MapInfo = ['Decoder ' + (channel + 1), result.decoded[channel], 'feature']
    const mean: MapInfo = ['Mean', result.spatialAvg, 'feature']
    const peak: MapInfo = ['Maximum', result.spatialMax, 'feature']
    const frames: MapInfo[][][] = [
      [
        [input, output, pred],
        [input, target, errors],
        [low, refined, gated],
        [target, pred, errors],
      ],
      [
        [input, skip, low],
        [skip, low, gated],
        [gated, skip, decoded],
        [decoded, output, pred],
      ],
      [
        [input, low, refined],
        [low, refined, gated],
        [low, refined, gated],
        [low, refined, gated],
      ],
      [
        [refined, mean, peak],
        [mean, peak, spatial],
        [refined, spatial, gated],
        [spatial, pred, errors],
      ],
      [
        [target, output, pred],
        [target, pred, errors],
        [input, pred, errors],
        [input, target, pred],
      ],
    ]
    const captions = [
      [
        'Select a pixel. Its probability is ' +
          f(result.prob[pixel]) +
          '. At the current threshold it becomes ' +
          (score.mask[pixel] ? 'part.' : 'background.'),
        'The ring marks the same coordinate in every panel. Orange marks extra pixels and violet marks missed ones.',
        'Follow one bridge feature from left to right. The first gate scales the entire channel. The second acts separately at each location.',
        'At this cutoff, ' +
          score.fp +
          ' background pixels were included and ' +
          score.fn +
          ' part pixels were missed. Move the cutoff and watch the colors change.',
      ],
      [
        'The encoder keeps the 32 × 32 grid. Its saved copy will reach the decoder through a separate connection.',
        'Select two adjacent pixels. Each pair at x = 2k and 2k + 1 shares a bridge column. The bridge has 16 columns.',
        'The decoder takes eight upsampled maps plus four skip maps. Its learned filters mix those 12 inputs into eight outputs.',
        'The final head reads all eight channels. Here the logit is ' +
          f(result.logits[pixel]) +
          ' and its probability is ' +
          f(result.prob[pixel]) +
          '.',
      ],
      [
        'Channel ' +
          (channel + 1) +
          ' has mean ' +
          f(result.avg[channel]) +
          ' and maximum ' +
          f(result.max[channel]) +
          ' across its 256 cells.',
        'The shared network returns ' +
          f(result.a[channel]) +
          ' and ' +
          f(result.b[channel]) +
          '. Sum them, then apply sigmoid to get ' +
          f(weight) +
          '.',
        'At this cell ' +
          f(result.low[channel][i]) +
          ' × ' +
          f(weight) +
          ' = ' +
          f(result.refined[channel][i]) +
          '. Select another cell. The channel multiplier stays fixed.',
        'Compare the bars. A multiplier near zero erases most of a feature. Near one, the input passes almost unchanged.',
      ],
      [
        'At the selected location the eight channels average ' +
          f(result.spatialAvg[i]) +
          ' and peak at ' +
          f(result.spatialMax[i]) +
          '.',
        'The last map uses both summaries inside a 7 × 7 neighborhood. Here its sigmoid returns ' +
          f(gate) +
          '.',
        'Switch channels. The multiplier ' +
          f(gate) +
          ' stays the same here, even when the incoming activation changes.',
        'The first map shows the gate, the second the decision. Check the last map for orange false positives and violet misses.',
      ],
      [
        'Training uses the continuous middle map. The threshold on the right is a later decision.',
        'Keep the same scene and cutoff as you switch models. Dice on this scene is ' +
          f(score.dice) +
          '.',
        'Change the validation scene. A score of ' +
          f(score.dice) +
          ' on a single image cannot tell you the test-set average.',
        'Trace one point across input, label and prediction. Before training, check that label boundaries line up with the image.',
      ],
    ]
    const sharedScale = Math.max(...result.low[channel], 1e-6)
    return (
      <>
        <div className="planes">
          {frames[stage][s].map((info) => (
            <Plane
              key={info[0]}
              info={info}
              pixel={pixel}
              setPixel={probe}
              scale={[low, refined, gated].includes(info) ? sharedScale : undefined}
            />
          ))}
        </div>
        <p>
          <SizedText options={captions[stage]} active={s} />
        </p>
        {stage === 0 && s === 3 ? (
          <Slider
            label="Mask cutoff"
            min={5}
            max={95}
            step={5}
            value={cut}
            display={num(cut / 100, 2)}
            onChange={setCut}
          />
        ) : stage === 4 && s === 1 ? (
          <Choice
            label="Model"
            options={['CBAM', 'Plain U-Net', 'Bypass CBAM']}
            value={mode}
            change={model}
          />
        ) : stage === 4 && s === 2 ? (
          <Choice
            label="Scene"
            options={checkpoint.scenes.map((_, j) => 'Validation ' + (j + 1))}
            value={example}
            change={select}
          />
        ) : stage === 2 || stage === 3 ? (
          channelLine
        ) : null}
        <Slider label="Pixel column" value={x} min={0} max={31} onChange={(v) => probe(32 * y + v)} />
        <Slider label="Pixel row" value={y} min={0} max={31} onChange={(v) => probe(32 * v + x)} />
      </>
    )
  }
  return (
    <Lab
      walkthrough={walkthrough}
      walkthroughTitle="Pixel inspector"
      title={
        [
          'Pixel classifier',
          'Encoder and skip',
          'Channel weights',
          'Spatial weights',
          'Mask comparison',
        ][stage]
      }
      icon={data.icon}
      player={player}
      replay={() => advance(-1)}
      reset={reset}
      heading="Inspect a prediction"
      controls={
        <>
          <Choice
            label="Scene"
            value={example}
            options={checkpoint.scenes.map((_, j) => 'Validation ' + (j + 1))}
            change={(v) => {
              stop()
              select(v)
            }}
          />
          {stage === 4 ? (
            <Choice
              label="Model"
              value={mode}
              options={['CBAM', 'Plain U-Net', 'Bypass CBAM']}
              change={(v) => {
                stop()
                model(v)
              }}
            />
          ) : null}
          {stage === 0 || stage === 4 ? (
            <Slider
              label="Mask cutoff"
              min={5}
              max={95}
              step={5}
              value={cut}
              display={num(cut / 100, 2)}
              onChange={(v) => {
                stop()
                setCut(v)
              }}
            />
          ) : (
            <Slider
              label="Channel"
              min={1}
              max={8}
              value={channel + 1}
              onChange={(v) => mapChange(v - 1)}
            />
          )}
          <p aria-live="polite">
            {cursor < 0
              ? what
              : mode !== 0 && cursor >= 3 && cursor <= 4
                ? 'This comparison skips both attention multiplications. Every gate is set to one.'
                : explanation[cursor]}
          </p>
        </>
      }
      stats={
        <Stats
          items={
            stage === 2
              ? [
                  ['Pooled mean', f(result.avg[channel])],
                  ['Pooled max', f(result.max[channel])],
                  ['Channel gate', f(weight)],
                ]
              : stage === 3
                ? [
                    ['Before', f(result.refined[channel][i])],
                    ['Spatial gate', f(gate)],
                    ['After', f(result.gated[channel][i])],
                  ]
                : [
                    ['Dice', f(score.dice)],
                    ['IoU', f(score.iou)],
                    ['FP / FN', score.fp + ' / ' + score.fn],
                  ]
          }
        />
      }
      math={
        <>
          <Formula>
            {
              [
                'p = 1 / (1 + exp(−z))',
                'Output size = ⌊(n + 2p − k) / stride⌋ + 1',
                'g = σ(MLP(avg) + MLP(max))',
                's = σ(BN(Conv₇ₓ₇([mean, max])))',
                'Dice = 2TP / (2TP + FP + FN)',
              ][stage]
            }
          </Formula>
          <p>
            {
              [
                'A logit of zero gives 0.5. At cutoff t, a foreground prediction requires z ≥ log(t / (1 − t)). The current logit boundary is ' +
                  f(Math.log(cut / (100 - cut))) +
                  '.',
                'For a padded 3 × 3 convolution with stride one, 32 + 2 − 3 + 1 = 32. The 2 × 2 pooling layer gives 16. The upsampled 8 channels join 4 skip channels. A 12 → 8 decoder has 12 × 8 × 9 + 8 = 872 parameters.',
                'The average and maximum vectors each have eight entries. Applying the same two-layer MLP twice shares 42 weights and biases. Here are its two outputs for channel ' +
                  (channel + 1) +
                  '.',
                'The filter has two 7 × 7 planes. Batch normalization uses fixed running statistics at inference. The browser folds its scale and shift into the filter. The sigmoid output multiplies each channel at this coordinate.',
                'Training minimizes BCEWithLogits + 1 − soft Dice. Soft Dice replaces binary predictions with probabilities and adds a small smoothing constant. Below, the evaluation mask is binary and IoU counts each positive pixel once.',
              ][stage]
            }
          </p>
          <Formula>
            {stage === 2
              ? 'σ(' + f(result.a[channel]) + ' + ' + f(result.b[channel]) + ') = ' + f(weight)
              : stage === 3
                ? f(result.low[channel][i]) +
                  ' × ' +
                  f(weight) +
                  ' × ' +
                  f(gate) +
                  ' = ' +
                  f(result.gated[channel][i])
                : stage === 4
                  ? 'Dice = ' +
                    2 * score.tp +
                    ' / ' +
                    (2 * score.tp + score.fp + score.fn) +
                    ' = ' +
                    f(score.dice)
                  : 'σ(' + f(result.logits[pixel]) + ') = ' + f(result.prob[pixel])}
          </Formula>
        </>
      }
      challenge={
        [
          'Choose a different scene and move the cutoff above 0.7. Which mistakes become more common?',
          'Trace the network through the decoder and see how a 16 × 16 map returns to 32 × 32.',
          'Find the channel with the smallest learned multiplier in this scene.',
          'Probe a location where the spatial gate passes less than half the activation.',
          'Switch to the separately trained plain U-Net and compare it at the same cutoff.',
        ][stage]
      }
      success={
        [
          example > 0 && cut > 70,
          cursor >= 5,
          weight === Math.min(...result.channels),
          gate < 0.5 && pixel !== 528,
          mode === 1,
        ][stage]
      }
      detail={
        <>
          <ModelFlow
            stage={cursor}
            mode={mode}
            onSelect={(idx) => {
              player.waitForInput()
              advance(idx)
              document.getElementById('vision-' + id)?.scrollIntoView({ block: 'center' })
            }}
          />
          <div className="paper notebook analysisPair">
            <div>
              <h3>Validation loss over 16 epochs</h3>
              <svg viewBox="0 0 380 148" role="img" aria-label="Validation losses of both networks">
                {[checkpoint.plainCurve, checkpoint.curve].map((values, j) => (
                  <polyline
                    key={j}
                    points={values.map((v, k) => [16 + k * 23, 128 - v * 70].join(',')).join(' ')}
                    fill="none"
                    stroke={j ? 'var(--accent)' : 'var(--blue)'}
                    strokeWidth="2.5"
                  />
                ))}
                <text x="15" y="145" fill="var(--muted)" fontSize="12">
                  1
                </text>
                <text x="351" y="145" fill="var(--muted)" fontSize="12">
                  16
                </text>
              </svg>
              <div className="row">
                <b style={{ color: 'var(--blue)' }}>Plain · {f(checkpoint.plainCurve[15])}</b>
                <b style={{ color: 'var(--accent)' }}>CBAM · {f(checkpoint.curve[15])}</b>
              </div>
            </div>
            <div>
              <h3>Does attention help?</h3>
              <p>
                On 32 separate synthetic test images at a fixed 0.50 cutoff, mean Dice was{' '}
                <b>{num(checkpoint.plainTest[0], 4)}</b> without attention and{' '}
                <b>{num(checkpoint.test[0], 4)}</b> with CBAM. This single paired run cannot establish a
                reliable advantage.
              </p>
              <p>
                The live maps use validation images. Bypassing the learned block tests how much a trained
                decoder depends on it. The plain model was trained independently.
              </p>
            </div>
          </div>
          <section className="paper notebook">
            <h3>Train on your own images</h3>
            <p>
              The notebook includes a tested PNG loader. Put matched files in{' '}
              <code>parts/train/images</code> and <code>parts/train/masks</code>. Use the same folders
              for validation and test. Each mask needs background 0 and foreground 1 or 255. Keep frames
              from the same recording together when splitting.
            </p>
            <p>
              Run the setup and reference cells, then call <code>train_on_folder("parts")</code>. This
              trains new weights on your pairs. The browser uses the bundled conveyor model.
            </p>
            <a className="link" href="#project-10">
              Open the training project →
            </a>
          </section>
          <Reader />
        </>
      }
    >
      <div className="visionStage" id={'vision-' + id}>
        <div className="pipeline">
          {['Image', 'Encoder', 'Bridge', 'Channel', 'Spatial', 'Decoder', 'Scores', 'Mask'].map(
            (name, j) => (
              <button
                key={j}
                aria-pressed={cursor === j}
                onClick={() => {
                  player.waitForInput()
                  advance(j)
                }}
              >
                {name}
              </button>
            ),
          )}
        </div>
        <div className="planes">
          {displayed.map((info, j) => (
            <Plane
              key={j}
              info={info}
              pixel={pixel}
              setPixel={probe}
              scale={
                (stage === 2 && cursor < 0) || cursor === 2 || cursor === 3
                  ? Math.max(...result.low[channel], 1e-6)
                  : undefined
              }
            />
          ))}
        </div>
        <div className="visionLegend">
          <div inert={cursor >= 0}>
            {stage === 2 || stage === 3 ? (
              channelLine
            ) : stage === 4 ? (
              <div className="errorLegend">
                <span>Correct part</span>
                <span>False positive</span>
                <span>Missed part</span>
              </div>
            ) : (
              <div className="heatLegend">
                0 <span />1
              </div>
            )}
          </div>
          <button className="link" inert={cursor < 0} onClick={stop}>
            Return to lesson view
          </button>
        </div>
        <small>
          <SizedText
            options={[
              'Select a pixel to inspect it.',
              'Features scaled per map. Gates use 0–1. Select a pixel to inspect it.',
              'Features share the original channel scale. Select a pixel to inspect it.',
            ]}
            active={
              (stage === 2 && cursor < 0) || cursor === 2 || cursor === 3
                ? 2
                : stage === 1 || stage === 3
                  ? 1
                  : 0
            }
          />
        </small>
        <div className="probe">
          <label>
            x{' '}
            <input
              aria-label="Pixel x"
              type="range"
              min="0"
              max="31"
              value={x}
              onChange={(e) => probe(y * 32 + Number(e.target.value))}
            />
            <output>{x}</output>
          </label>
          <label>
            y{' '}
            <input
              aria-label="Pixel y"
              type="range"
              min="0"
              max="31"
              value={y}
              onChange={(e) => probe(x + 32 * Number(e.target.value))}
            />
            <output>{y}</output>
          </label>
        </div>
      </div>
    </Lab>
  )
}
