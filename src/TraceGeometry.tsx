import { FoundationTrace } from './FoundationTrace'
import { NetworkTrace } from './NetworkTrace'
import { VolumeTrace } from './VolumeTrace'
import { traces } from './traces'
import { short } from './traceSpec'
import type { ReactNode } from 'react'
const blue = 'var(--deep)',
  teal = 'var(--ix-accent)',
  grey = 'var(--muted)',
  ink = 'var(--ink)'

function Diagram({ children, label, text }: { children: ReactNode; label: string; text: string }) {
  return (
    <div className="ixSketch">
      <svg role="img" viewBox="0 0 346 154" aria-label={label}>
        {children}
      </svg>
      <div>
        <b>{label}</b>
        <p>{text}</p>
      </div>
    </div>
  )
}
function Regression({ value }: { value: number }) {
  const [avg, , w, estimate] = traces['linear-regression'].steps(value).map((a) => a[2])
  const X = (n: number) => 32 + (n - 10) * 14
  const Y = (n: number) => 137 - 8.5 * n
  const fit = (x: number) => avg + (x - 20) * w
  return (
    <Diagram
      label={'25 pages · ' + short(estimate) + ' min'}
      text="The dotted segments are the errors the fit tries to shrink. The line always passes through the average job, shown as a hollow ring."
    >
      {[5, 10, 15].map((t) => (
        <g key={t}>
          <path d={'M25 ' + Y(t) + 'h299'} stroke="var(--border)" />
          <text x="19" y={Y(t) + 4} fill={grey} textAnchor="end">
            {t}
          </text>
        </g>
      ))}
      <path
        d={'M' + X(10) + ' ' + Y(fit(10)) + 'L' + X(30) + ' ' + Y(fit(30))}
        stroke={blue}
        strokeWidth={2.5}
      />
      {[4, 5, value].map((y, i) => {
        const n = 10 * (1 + i)
        return (
          <g key={i}>
            <line
              x1={X(n)}
              x2={X(n)}
              y1={Y(y)}
              y2={Y(fit(n))}
              stroke={grey}
              strokeDasharray="3 2"
              strokeWidth={1.7}
            />
            <circle cx={X(n)} cy={Y(y)} r={5} fill={i === 2 ? blue : ink} />
            <text x={X(n)} y="149" fill={grey} textAnchor="middle">
              {n}
            </text>
          </g>
        )
      })}
      <circle cx={X(20)} cy={Y(avg)} r="7" stroke={blue} fill="none" strokeWidth={2} />
      <path d={'M' + X(25) + ' ' + Y(estimate) + 'V134'} stroke={teal} strokeDasharray="4 3" />
      <circle cx={X(25)} cy={Y(estimate)} r={5} fill={teal} />
      <text x={X(25)} y={149} fill={teal} textAnchor="middle">
        25
      </text>
    </Diagram>
  )
}

function Split({ value }: { value: number }) {
  const x = 42 + 52 * value + 26
  return (
    <Diagram
      label={'Split after ' + value + ' jobs'}
      text="Filled dots mean same-day service. Count the filled dots on each side, then compare the two fractions."
    >
      <path d={'M22 16 H' + x + 'V103H22Z'} fill="var(--soft)" />
      <path d={'M' + x + ' 16 H324V103H' + x + 'Z'} fill={teal} opacity=".1" />
      <path d={'M' + x + ' 8V113'} stroke={blue} strokeWidth="2" strokeDasharray="5 3" />
      {[1, 1, 0, 1, 0, 0].map((y, i) => (
        <g key={i}>
          <circle
            cx={42 + 52 * i}
            cy={54}
            r="13"
            stroke={i <= value ? blue : teal}
            strokeWidth="2"
            fill={y ? (i <= value ? blue : teal) : 'var(--paper)'}
          />
          <text x={42 + 52 * i} y={90} fill={ink} textAnchor="middle">
            {i}
          </text>
        </g>
      ))}
      <text x={173} y={138} textAnchor="middle" fill={grey}>
        Jobs ahead
      </text>
    </Diagram>
  )
}
function Groups({ value }: { value: number }) {
  const [, a, b, c] = traces.clustering.steps(value).map((s) => s[2])
  const X = (n: number) => 24 + n * 33
  return (
    <Diagram
      label={'New boundary · ' + short(c)}
      text="The top row shows homes assigned using the old centers. Follow each line down to the new group mean. The dashed divider marks the next assignment boundary."
    >
      <path d={'M' + X(c) + ' 5V146'} stroke={grey} strokeDasharray="4 5" />
      {[0, 1, value, 8, 9].map((n, i) => (
        <g key={i}>
          <line
            x1={X(n)}
            y1={41}
            x2={X(n <= 4.5 ? a : b)}
            y2={107}
            stroke={n <= 4.5 ? blue : teal}
            opacity={i === 2 ? 1 : 0.45}
            strokeWidth="2"
          />
          <circle cx={X(n)} cy="41" r={i === 2 ? 9 : 6} fill={n <= 4.5 ? blue : teal} />
          <text x={X(n)} y="21" textAnchor="middle" fill={ink}>
            {n}
          </text>
        </g>
      ))}
      {[a, b].map((n, i) => (
        <g key={i}>
          <rect x={X(n) - 7} y="100" width="14" height="14" fill={i ? teal : blue} />
          <text x={X(n)} y="134" fill={ink} textAnchor="middle">
            {short(n)}
          </text>
        </g>
      ))}
    </Diagram>
  )
}
function Budget({ value }: { value: number }) {
  return (
    <Diagram
      label={value + ' tokens available'}
      text="A and B support the same claim. Green marks the only passage that can support the battery claim. The dashed line is the available space."
    >
      {[false, true].map((skip, j) => {
        let left = value
        return (
          <g key={j} transform={'translate(9 ' + (23 + 71 * j) + ')'}>
            <text x="0" y="0" fill={grey}>
              {skip ? 'Skip duplicate' : 'Rank first'}
            </text>
            <rect x="0" y="9" width={220 * 1.48} height={32} rx="4" fill="var(--side)" />
            {[70, 70, 60].map((size, i) => {
              if ((i === 1 && skip) || size > left) return null
              const x = (value - left) * 1.48
              left -= size
              return (
                <g key={i}>
                  <rect
                    x={x}
                    y="9"
                    width={size * 1.48 - 2}
                    height="32"
                    rx="4"
                    fill={i === 2 ? teal : blue}
                    opacity={i === 1 ? 0.55 : 1}
                  />
                  <text x={x + size * 0.74} y={30} fill="var(--primary-text)" textAnchor="middle">
                    {'ABC'[i]} · {size}
                  </text>
                </g>
              )
            })}
            <line
              x1={1.48 * value}
              x2={1.48 * value}
              y1="3"
              y2="48"
              stroke={ink}
              strokeDasharray="3 2"
            />
          </g>
        )
      })}
    </Diagram>
  )
}

function Band({ value }: { value: number }) {
  const rad = (value * Math.PI) / 180
  const dx = Math.sqrt(2) * Math.cos(rad),
    dy = Math.sqrt(2) * Math.sin(rad)
  return (
    <Diagram
      label="Same radius, different surprise"
      text="The long axis runs along the shared reading. The short axis measures disagreement. The point travels on the same circle, but the ellipse shows which directions usually vary."
    >
      <g transform="translate(173 76)">
        <ellipse rx={46 * Math.sqrt(1.9)} ry={46 * Math.sqrt(0.1)} fill="var(--soft)" stroke={blue} />
        <circle r={46 * Math.SQRT2} fill="none" stroke={grey} strokeDasharray="3 4" />
        <path d="M-100 0H100M0-70V70" stroke={grey} opacity=".65" />
        <path
          d={'M0 0H' + 46 * dx + 'V' + -46 * dy + 'Z'}
          fill={teal}
          fillOpacity=".13"
          stroke={teal}
          strokeWidth="2"
        />
        <circle cx={46 * dx} cy={-46 * dy} r="5.5" fill={blue} />
        <text x="110" y="5" fill={grey}>
          Shared
        </text>
        <text x="-78" y="-53" textAnchor="end" fill={grey}>
          Difference
        </text>
      </g>
    </Diagram>
  )
}

export function TraceGeometry({ slug, value }: { slug: string; value: number }) {
  if (slug === 'cbam' || slug === 'unet') return <VolumeTrace slug={slug} value={value} />
  if (slug === 'linear-regression') return <Regression value={value} />
  if (slug === 'trees') return <Split value={value} />
  if (slug === 'clustering') return <Groups value={value} />
  if (slug === 'retrieval') return <Budget value={value} />
  if (slug === 'mahalanobis') return <Band value={value} />
  return (
    <>
      <FoundationTrace slug={slug} value={value} />
      <NetworkTrace slug={slug} value={value} />
    </>
  )
}
