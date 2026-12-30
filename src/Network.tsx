import { useId, useSyncExternalStore, type CSSProperties } from 'react'
import { useReducedMotion } from './motion'
import type { Example } from './model'

export const stages = ['Input layer', 'Hidden layer 1', 'Hidden layer 2', 'Output layer']
const compactScreen = window.matchMedia('(max-width: 700px)')
function subscribe(callback: () => void) {
  compactScreen.addEventListener('change', callback)
  return () => compactScreen.removeEventListener('change', callback)
}
const rows = [
  [113, 209, 305],
  [86, 168, 250, 332],
  [113, 209, 305],
  [150, 268],
]
export const colors = ['#dc652e', '#3978ca', '#179277', '#c67617']
type Props = {
  example: Example
  values: number[][]
  step: number
  playing: boolean
  speed: number
  errors?: number[][]
  select: (layer: number, index: number) => void
}

export function Network({ example, values, step, playing, speed, select, errors }: Props) {
  const reverse = !!errors
  const reduced = useReducedMotion()
  const prefix = useId()
  const compact = useSyncExternalStore(subscribe, () => compactScreen.matches)
  const columns = compact ? [64, 194, 326, 456] : [132, 314, 496, 678]
  const bend = compact ? 58 : 77
  return (
    <div className="graph">
      <svg
        viewBox={compact ? '0 0 520 382' : '0 0 810 390'}
        role="group"
        aria-label="Interactive neural network"
      >
        <defs>
          {colors.slice(1).map((color, i) => (
            <linearGradient key={i} id={prefix + i} x1="0%" x2="100%" y1="0%" y2="0%">
              <stop stopColor={colors[i]} />
              <stop offset="1" stopColor={color} />
            </linearGradient>
          ))}
        </defs>
        {example.layers.map(({ weights }, i) =>
          weights.map((row, j) =>
            row.map((weight, k) => {
              if (!weight) return null
              const x = columns[i],
                y = rows[i][k],
                end = columns[i + 1],
                bottom = rows[i + 1][j]
              const path = reverse
                ? `M${end},${bottom} C${end - bend},${bottom} ${x + bend},${y} ${x},${y}`
                : `M${x},${y} C${x + bend},${y} ${end - bend},${bottom} ${end},${bottom}`
              const active = step === (reverse ? i + 1 : i)
              // Each edge contributes one term to the destination's sum.
              const source = errors ? errors[i][j] : values[i][k]
              const term = weight * source
              const color = term < 0 ? '#d77b25' : '#245fff'
              return (
                <g key={[i, j, k].join('-')}>
                  <title>
                    {(reverse ? 'Gradient term ' : 'Contribution ') +
                      source.toFixed(3) +
                      ' × ' +
                      weight.toFixed(3) +
                      ' ≈ ' +
                      term.toFixed(3)}
                  </title>
                  <path
                    d={path}
                    stroke={active ? color : `url(#${prefix}${i})`}
                    fill="none"
                    strokeWidth={1.05 + Math.abs(weight) * 0.57}
                    opacity={active ? (term === 0 ? 0.16 : 0.82) : 0.34}
                    strokeDasharray={active && term < 0 ? '6 4' : undefined}
                  />
                  {playing && active && !reduced && term !== 0 && (
                    <g className="pulse" pointerEvents="none">
                      <circle r={6 + Math.min(4, Math.abs(term) * 3)} fill={color} stroke="white" />
                      <path
                        d={term < 0 ? 'M-3 0H3' : 'M-3 0H3M0 -3V3'}
                        stroke="white"
                        strokeWidth="1.7"
                      />
                      <animateMotion
                        path={path}
                        dur={1.65 / speed + 's'}
                        begin={(-(j + k) * 0.13) / speed + 's'}
                        repeatCount="indefinite"
                      />
                    </g>
                  )}
                </g>
              )
            }),
          ),
        )}
        {values.map((layer, i) => (
          <g key={i} style={{ '--tone': colors[i] } as CSSProperties}>
            <g transform={`translate(${columns[i]} 29)`} className="layer-title">
              <circle cx={i === 1 || i === 2 ? -62 : -53} cy="-1" r="4.5" fill={colors[i]} />
              <text textAnchor="middle" x={compact ? 0 : 6} y="4">
                {compact ? stages[i].replace(' layer', '') : stages[i]}
              </text>
            </g>
            {layer.map((value, j) => {
              const label = i === 0 ? example.features[j] : i === 3 ? example.classes[j] : ''
              const valueText = i === 3 ? Math.round(value * 100) + '%' : value.toFixed(2)
              const active = step === i
              return (
                <g
                  key={j}
                  role="button"
                  tabIndex={0}
                  className={active ? 'node active' : 'node'}
                  aria-label={`${stages[i]}, ${label || 'neuron ' + (j + 1)}, ${valueText}. Inspect`}
                  onClick={() => select(i, j)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      select(i, j)
                    }
                  }}
                  transform={`translate(${columns[i]} ${rows[i][j]})`}
                >
                  {label && (
                    <text
                      className="node-label"
                      y={compact ? 52 : 5}
                      x={compact ? 0 : i ? 41 : -41}
                      textAnchor={compact ? 'middle' : i ? 'start' : 'end'}
                    >
                      {label}
                    </text>
                  )}
                  <circle className="ring" r="33" />
                  <circle className="core" r="26" />
                  <text textAnchor="middle" className="value" y="5">
                    {valueText}
                  </text>
                </g>
              )
            })}
          </g>
        ))}
      </svg>
    </div>
  )
}
