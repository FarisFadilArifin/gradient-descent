import { useState, useRef } from 'react'
import { useSceneCamera } from './useSceneCamera'
import { projection } from './camera'
import { useOnScreen } from './motion'
import './volumeTrace.css'

// Orthographic camera looking down the channel axis at a shallow angle.
// x and y span the feature plane. z measures height in SVG units.
type Point = [number, number, number]
const heightScale = Math.sqrt(1 - 0.37 ** 2)
const project = ([x, y, z]: Point) => [
  155 + (x - y) * Math.SQRT1_2,
  191 + (x + y) * Math.SQRT1_2 * 0.37 - z * heightScale,
]
const line = (...p: Point[]) => 'M' + p.map((q) => project(q).join(',')).join('L')
const face = (...p: Point[]) => line(...p) + 'Z'
const plane = (s: number, z: number) => face([-s, -s, z], [s, -s, z], [s, s, z], [-s, s, z])
const grid = (s: number, z: number, n: number) => {
  let d = ''
  for (let i = 1; i < n; i++) {
    const u = (2 * s * i) / n - s
    d += line([-s, u, z], [s, u, z]) + line([u, -s, z], [u, s, z])
  }
  return d
}

function Slab({
  s,
  bottom,
  top,
  tint,
  divisions,
  levels,
}: {
  s: number
  bottom: number
  top: number
  tint: string
  divisions: number
  levels: number
}) {
  let lattice = ''
  for (let i = 1; i < levels; i++) {
    const z = bottom + ((top - bottom) * i) / levels
    lattice += line([-s, s, z], [s, s, z], [s, -s, z])
  }
  for (let j = 0; j <= divisions; j++) {
    const u = (2 * s * j) / divisions - s
    lattice += line([s, u, bottom], [s, u, top]) + line([u, s, bottom], [u, s, top])
  }
  return (
    <g fill={tint}>
      <path d={face([-s, s, bottom], [s, s, bottom], [s, s, top], [-s, s, top])} fillOpacity=".77" />
      <path d={face([s, -s, bottom], [s, s, bottom], [s, s, top], [s, -s, top])} />
      <path
        fill="none"
        d={lattice}
        stroke="var(--paper)"
        strokeWidth={levels > 20 ? 0.48 : 1.2}
        opacity=".74"
      />
      <path d={plane(s, top)} fill="var(--paper)" />
      <path d={plane(s, top)} fillOpacity=".37" stroke={tint} strokeWidth="1.1" />
      <path d={grid(s, top, divisions)} stroke={tint} strokeWidth=".8" strokeOpacity=".7" />
    </g>
  )
}

function MaskStack({ side, spatial }: { side: number; spatial: boolean }) {
  const s = 20 + 1.5 * side
  const end = s - (2 * s) / side
  const column = (z: number) => face([end, end, z], [end, s, z], [s, s, z], [s, end, z])
  const corner = project([-s, s, 112])
  const target = project([(s + end) / 2, (s + end) / 2, 144])
  return (
    <>
      <Slab s={s} bottom={0} top={112} tint="var(--vtNeutral)" levels={64} divisions={side} />
      <path
        d={
          line([-s, s, 112], [-s, s, 144]) +
          line([s, -s, 112], [s, -s, 144]) +
          line([s, s, 112], [s, s, 144])
        }
        stroke="var(--muted)"
        strokeDasharray="3 4"
        opacity=".7"
      />
      <text
        x="29"
        y={corner[1] - 9}
        textAnchor="middle"
        fill="var(--ink)"
        fontSize="16"
        fontWeight="600"
      >
        64
      </text>
      <g opacity={spatial ? 0.6 : 1}>
        <path
          d={plane(s, 112)}
          fill="var(--deep)"
          fillOpacity={spatial ? 0.06 : 0.65}
          stroke="var(--deep)"
          strokeWidth={spatial ? 1 : 2}
        />
        <path d={'M38 ' + corner[1] + 'H' + corner[0]} stroke="var(--deep)" strokeDasharray="3 3" />
        {Array.from({ length: 64 }, (_, i) => (
          <rect
            key={i}
            x="24"
            y={corner[1] + (i * 112 * heightScale) / 64 - 0.6}
            width="11"
            height="1.27"
            fill="var(--deep)"
            opacity={i === 0 ? 1 : 0.55}
          />
        ))}
        <rect x="22" y={corner[1] - 2} width="15" height="4" fill="var(--deep)" rx="1" />
      </g>
      <path d={plane(s, 144)} fill="var(--paper)" />
      <path
        d={plane(s, 144)}
        fill="var(--secondDot)"
        fillOpacity=".16"
        stroke="var(--secondDot)"
        strokeWidth="1.3"
      />
      <path d={grid(s, 144, side)} stroke="var(--secondDot)" strokeWidth=".8" opacity=".56" />

      {spatial ? (
        <>
          <path
            d={
              face([end, s, 112], [s, s, 112], [s, s, 0], [end, s, 0]) +
              face([s, end, 112], [s, s, 112], [s, s, 0], [s, end, 0])
            }
            fill="var(--secondDot)"
            opacity=".94"
          />
          <path d={column(112)} fill="var(--secondDot)" />
          <path
            d={line([(s + end) / 2, (s + end) / 2, 144], [(s + end) / 2, (s + end) / 2, 112])}
            stroke="var(--secondDot)"
            strokeWidth="2.3"
          />
          <path d={column(144)} fill="var(--secondDot)" stroke="var(--secondDot)" strokeWidth="1.8" />
          <circle
            cx={target[0]}
            cy={target[1]}
            r="5"
            fill="var(--secondDot)"
            stroke="var(--paper)"
            strokeWidth="1.6"
          />
          <path
            className="vtPulse"
            d={line([s, s, 143], [s, s, 0])}
            stroke="var(--paper)"
            strokeWidth="2"
          />
        </>
      ) : (
        <path
          d={plane(s, 112)}
          className="vtPulse"
          fill="none"
          stroke="var(--paper)"
          strokeWidth="1.8"
        />
      )}
    </>
  )
}

function KernelStack({ side, skip }: { side: number; skip: boolean }) {
  const s = 9 * side
  // One window through six encoder and ten decoder channels, opened at the join.
  const layers = [
    { n: 10, z: 0, tint: 'var(--deep)' },
    { n: 6, z: 99, tint: 'var(--secondDot)' },
  ]
  return (
    <>
      <path d={plane(63, 0)} fill="var(--paper)" stroke="var(--border)" />
      <path d={grid(63, 0, 7)} stroke="var(--border)" />
      {layers.map(({ n, z, tint }, i) => {
        const active = i === Number(skip)
        const top = z + n * 8
        const y1 = project([0, 0, top])[1],
          y2 = project([0, 0, z])[1]
        return (
          <g key={i}>
            {i === 1 && (
              <path
                d={
                  line([-s, s, 80], [-s, s, z]) +
                  line([s, -s, 80], [s, -s, z]) +
                  line([s, s, 80], [s, s, z])
                }
                stroke="var(--muted)"
                strokeDasharray="3 3"
              />
            )}
            <Slab
              s={s}
              divisions={side}
              levels={n}
              bottom={z}
              top={top}
              tint={active ? tint : 'var(--vtNeutral)'}
            />
            <path
              d={'M41 ' + y1 + 'h-5V' + y2 + 'h5'}
              fill="none"
              stroke={active ? tint : 'var(--muted)'}
              strokeWidth="1.5"
            />
            <text
              x="30"
              y={(y1 + y2) / 2 + 5}
              textAnchor="end"
              fill="var(--ink)"
              fontSize="16"
              fontWeight="600"
            >
              {n}
            </text>
            {active && (
              <path
                d={plane(s, top)}
                className="vtPulse"
                fill="none"
                stroke="var(--paper)"
                strokeWidth="1.8"
              />
            )}
          </g>
        )
      })}
    </>
  )
}

type Camera = { yaw: number; pitch: number }

// Keep the same 3D feature coordinates as the initial view. Reproject around
// the middle of the stack, with the nearest faces chosen by the view direction.
function RotatedVolume({
  camera,
  cbam,
  side,
  focus,
}: {
  camera: Camera
  cbam: boolean
  side: number
  focus: number
}) {
  const a = Math.PI / 4 + camera.yaw,
    b = Math.asin(0.37) + camera.pitch
  const sa = Math.sin(a),
    ca = Math.cos(a),
    sb = Math.sin(b),
    cb = Math.cos(b)
  const s = cbam ? 20 + 1.5 * side : 9 * side
  const zoom = Math.min(
    1,
    106 / (Math.SQRT2 * Math.max(s, cbam ? s : 63) * Math.abs(sb) + 75 * Math.abs(cb)),
  )
  const point = ([x, y, z]: Point) => [
    155 + zoom * (x * ca - y * sa),
    122 + zoom * ((x * sa + y * ca) * sb - (z - 74) * cb),
  ]
  const path = (...ps: Point[]) => 'M' + ps.map((p) => point(p).join(',')).join('L')
  const square = (s: number, z: number) => path([-s, -s, z], [s, -s, z], [s, s, z], [-s, s, z]) + 'Z'
  const xf = sa * cb >= 0 ? s : -s,
    yf = ca * cb >= 0 ? s : -s
  const plate = (r: number, z: number, n: number, color: string, emphasis = false) => {
    let d = ''
    for (let i = 1; i < n; i++) {
      const u = (2 * r * i) / n - r
      d += path([-r, u, z], [r, u, z]) + path([u, -r, z], [u, r, z])
    }
    return (
      <g>
        <path d={square(r, z)} fill="var(--paper)" />
        <path d={square(r, z)} stroke={color} fill={color} fillOpacity={emphasis ? 0.65 : 0.28} />
        <path d={d} stroke={color} fill="none" strokeWidth=".8" />
      </g>
    )
  }
  const slabs = cbam
    ? [{ z: 0, top: 112, n: 64, color: 'var(--vtNeutral)', active: !focus }]
    : [
        { z: 0, top: 80, n: 10, color: focus ? 'var(--vtNeutral)' : 'var(--deep)', active: !focus },
        {
          z: 99,
          top: 147,
          n: 6,
          color: focus ? 'var(--secondDot)' : 'var(--vtNeutral)',
          active: !!focus,
        },
      ]
  const lid = cbam ? plate(s, 144, side, 'var(--secondDot)') : plate(63, 0, 7, 'var(--border)')
  const above = sb >= 0
  const lidFirst = cbam ? !above : above
  const middle = s - s / side
  const target = point([middle, middle, 144])
  return (
    <>
      {lidFirst && lid}
      {[-s, s].flatMap((x) =>
        [-s, s].map((y) => (
          <path
            key={x + '/' + y}
            d={path([x, y, cbam ? 112 : 80], [x, y, cbam ? 144 : 99])}
            stroke="var(--muted)"
            strokeDasharray="3 4"
          />
        )),
      )}
      {(above ? slabs : slabs.reverse()).map(({ z, top, color, n, active }) => {
        let lattice = ''
        for (let j = 1; j < n; j++) {
          const h = z + ((top - z) * j) / n
          lattice += path([-xf, yf, h], [xf, yf, h], [xf, -yf, h])
        }
        for (let j = 0; j <= side; j++) {
          const u = (j * 2 * s) / side - s
          lattice += path([u, yf, z], [u, yf, top]) + path([xf, u, z], [xf, u, top])
        }
        const cap = above ? top : z
        return (
          <g key={n}>
            <path
              d={path([-xf, yf, z], [xf, yf, z], [xf, yf, top], [-xf, yf, top]) + 'Z'}
              fill={color}
              fillOpacity=".77"
            />
            <path
              d={path([xf, -yf, z], [xf, yf, z], [xf, yf, top], [xf, -yf, top]) + 'Z'}
              fill={color}
            />
            <path
              d={lattice}
              fill="none"
              stroke="var(--paper)"
              strokeWidth={n === 64 ? 0.48 : 1.2}
              opacity=".74"
            />
            {plate(s, cap, side, active && cbam ? 'var(--deep)' : color, active && cbam)}
            {active && (
              <path
                className="vtPulse"
                d={square(s, cbam ? top : cap)}
                fill="none"
                stroke="var(--paper)"
                strokeWidth="2"
              />
            )}
          </g>
        )
      })}
      {!lidFirst && lid}
      {cbam && !!focus && (
        <>
          <path
            d={path([middle, middle, 144], [middle, middle, 0])}
            stroke="var(--secondDot)"
            strokeWidth={Math.max(4, (2 * s) / side)}
            opacity=".93"
          />
          <path
            className="vtPulse"
            d={path([middle, middle, 144], [middle, middle, 0])}
            stroke="var(--paper)"
            strokeWidth="2"
          />
          <circle
            cx={target[0]}
            cy={target[1]}
            r="5"
            fill="var(--secondDot)"
            stroke="var(--paper)"
            strokeWidth="1.6"
          />
        </>
      )}
      {slabs.map(({ n, top, z, active }) => {
        const m = point([-Math.sign(ca) * s, Math.sign(sa) * s, (top + z) / 2])
        const y = cbam ? 62 : n === 6 ? 67 : 173
        return (
          <g key={n}>
            {cbam &&
              Array.from({ length: 64 }, (_, i) => (
                <rect
                  key={i}
                  x="12"
                  y={y + 10 + i * 1.67}
                  width="12"
                  height="1.25"
                  fill="var(--deep)"
                  opacity={i === 0 ? 1 : 0.5}
                />
              ))}
            <path
              d={'M32 ' + y + 'L' + m.join(',')}
              stroke={active ? 'var(--deep)' : 'var(--muted)'}
              strokeDasharray="3 3"
            />
            <text x={18} y={y + 5} fontWeight="600" fontSize="15" textAnchor="middle" fill="var(--ink)">
              {n}
            </text>
          </g>
        )
      })}
    </>
  )
}

export function VolumeTrace({ slug, value }: { slug: string; value: number }) {
  const [focus, pick] = useState(1)
  const { camera, events, controls } = useSceneCamera<SVGSVGElement>()
  const turned = !!(camera.yaw || camera.pitch)
  const { zoom, dx, dy } = projection(camera, 290, 234)
  const ref = useRef<HTMLDivElement>(null)
  const live = useOnScreen(ref)
  const cbam = slug === 'cbam'
  const area = value ** 2
  const labels = cbam ? ['Channel', 'Spatial'] : ['Decoder', 'Skip']
  const count = cbam ? (focus ? 64 : area) : area * (focus ? 6 : 10)
  const title = cbam
    ? focus
      ? 'One location across all channels'
      : 'One channel across all locations'
    : focus
      ? 'Encoder weights in one filter'
      : 'Decoder weights in one filter'
  const caption = cbam
    ? focus
      ? 'The green mark selects one position. Its multiplier applies through the full stack.'
      : 'Each blue tick supplies one gate for an entire sheet. The top channel is highlighted.'
    : 'Each channel covers a ' +
      value +
      ' × ' +
      value +
      ' window. The two stacks align at the same pixel and share one output bias.'
  return (
    <div className="vtVolume" ref={ref} data-live={live}>
      <div className="vtInner">
        <div className="volumeViewport">
          <svg
            {...events}
            viewBox={[-dx / zoom, -dy / zoom, 290 / zoom, 234 / zoom].join(' ')}
            role="img"
            aria-label={
              cbam
                ? 'A spatial mask with ' + area + ' cells above 64 channels. ' + title + '.'
                : 'A ' +
                  value +
                  ' by ' +
                  value +
                  ' kernel spanning six skip channels and ten decoder channels.'
            }
          >
            <title>Drag to rotate · Double-click to reset</title>
            {turned ? (
              <RotatedVolume camera={camera} cbam={cbam} side={value} focus={focus} />
            ) : cbam ? (
              <MaskStack side={value} spatial={!!focus} />
            ) : (
              <KernelStack side={value} skip={!!focus} />
            )}
          </svg>
          {controls}
        </div>
        <div className="vtLegend">
          <div role="group" aria-label={cbam ? 'Inspect a mask' : 'Inspect kernel weights'}>
            {labels.map((name, i) => (
              <button type="button" key={name} aria-pressed={i === focus} onClick={() => pick(i)}>
                {name}
              </button>
            ))}
          </div>
          <div className="vtReadout" aria-live="polite">
            <b>{title}</b>
            <strong>
              {cbam
                ? (focus ? '64' : value + ' × ' + value + ' = ' + count) +
                  ' ' +
                  (count === 1 ? 'value' : 'values') +
                  ' scaled'
                : area + ' × ' + (focus ? 6 : 10) + ' = ' + count + ' weights'}
            </strong>
            <span>{caption}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
