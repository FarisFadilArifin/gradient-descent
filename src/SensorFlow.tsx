import { useId, useRef } from 'react'
import { SpatialStage } from './SpatialStage'
import { sensorScene } from './sensorScene'
import { Minus, Plus } from 'lucide-react'

const display = (v: number) => Number(v.toFixed(3))
export default function SensorFlow({
  value,
  adjust,
  step,
  active,
}: {
  value: number
  adjust: (v: number) => void
  step: number
  active: boolean
}) {
  const id = useId()
  const level = useRef(value)
  const mean = (4 + value) / 2
  const loss = (4 - value) ** 2 / 4
  const original = [4, value]
  return (
    <div className="sensorFlow">
      <div className="sensorInputs">
        <span>
          Sensor A <b>4</b>
        </span>
        <span>
          Sensor B
          <button
            aria-label="Lower second sensor"
            disabled={value <= 0}
            onClick={() => adjust(display(value - 0.1))}
          >
            <Minus />
          </button>
          <input
            aria-label="Second sensor"
            type="number"
            min={0}
            max={10}
            step={0.1}
            value={value}
            onChange={(e) => {
              const n = e.currentTarget.valueAsNumber
              if (Number.isFinite(n)) adjust(Math.round(10 * Math.min(10, Math.max(0, n))) / 10)
            }}
          />
          <button
            aria-label="Raise second sensor"
            disabled={value >= 10}
            onClick={() => adjust(display(value + 0.1))}
          >
            <Plus />
          </button>
        </span>
      </div>
      <SpatialStage
        active={active}
        restart={step}
        height={445}
        label={
          'Readings 4 and ' +
          value +
          ' become ' +
          display(mean) +
          '. Both outputs are ' +
          display(mean) +
          '. Mean squared error ' +
          display(loss)
        }
        draw={(view) => {
          level.current = active ? value + (level.current - value) * Math.exp(-view.dt * 7) : value
          if (Math.abs(level.current - value) < 0.002) level.current = value
          sensorScene(view, step, value, level.current)
        }}
      >
        <svg
          viewBox="0 0 560 258"
          role="img"
          aria-label={
            'Readings 4 and ' +
            value +
            ' become ' +
            display(mean) +
            '. Both outputs are ' +
            display(mean) +
            '. Mean squared error ' +
            display(loss)
          }
        >
          <defs>
            <linearGradient id={id + 'a'}>
              <stop stopColor="var(--deep)" stopOpacity=".3" />
              <stop offset="1" stopColor="var(--deep)" stopOpacity=".04" />
            </linearGradient>
            <linearGradient id={id + 'b'}>
              <stop stopColor="var(--secondDot)" stopOpacity=".28" />
              <stop offset="1" stopColor="var(--deep)" stopOpacity=".06" />
            </linearGradient>
          </defs>
          {['Readings', 'One number', 'Rebuilt'].map((text, i) => (
            <text
              key={text}
              x={[70, 280, 490][i]}
              y="25"
              fontSize="17"
              fontWeight="540"
              fill={step === i ? 'var(--deep)' : 'var(--muted)'}
            >
              {text}
            </text>
          ))}
          {original.map((n, j) => {
            const color = j ? 'var(--secondDot)' : 'var(--deep)'
            const y = j ? 203 : 84
            const input = 'M108 ' + y + ' C174 ' + y + ' 192 143 231 143'
            const output = 'M329 143 C368 143 386 ' + y + ' 452 ' + y
            return (
              <g key={j}>
                <path
                  d={
                    'M108 ' +
                    (y - 20) +
                    ' C174 ' +
                    (y - 20) +
                    ' 192 137 231 137 L231 149 C192 149 174 ' +
                    (y + 20) +
                    ' 108 ' +
                    (y + 20) +
                    ' Z'
                  }
                  fill={'url(#' + id + (j ? 'b' : 'a') + ')'}
                />
                {[input, output].map((d, i) => (
                  <g key={i} fill="none" stroke={i ? 'var(--deep)' : color}>
                    <path d={d} strokeWidth="2" opacity=".25" />
                    <path
                      d={d}
                      className="flowPulse"
                      pathLength="100"
                      strokeDasharray="7 93"
                      strokeWidth="4"
                      strokeLinecap="round"
                      style={{ animationDelay: i ? '-1.6s' : '0s' }}
                    />
                  </g>
                ))}
                {[70, 490].map((cx, i) => (
                  <g key={cx}>
                    <rect
                      x={cx - 42}
                      y={y - 33}
                      width="84"
                      height="66"
                      rx="13"
                      fill="var(--bg)"
                      stroke={i ? 'var(--deep)' : color}
                      strokeOpacity={step === i * 2 ? 1 : 0.35}
                      strokeWidth={step === i * 2 ? 2 : 1}
                    />
                    <text x={cx} y={y + 3} fontWeight="630" fontSize="24" fill="var(--ink)">
                      {display(i ? mean : n)}
                    </text>
                    <rect x={cx - 31} y={y + 15} width="62" height="6" rx="3" fill="var(--border)" />
                    <rect
                      x={cx - 31}
                      y={y + 15}
                      width={6.2 * (i ? mean : n)}
                      height="6"
                      rx="3"
                      fill={i ? 'var(--deep)' : color}
                    />
                    {i === 1 && (
                      <line
                        x1={cx - 31 + 6.2 * n}
                        x2={cx - 31 + 6.2 * n}
                        y1={y + 12}
                        y2={y + 24}
                        stroke="var(--ink)"
                        strokeWidth="2"
                      />
                    )}
                  </g>
                ))}
                <text x="490" y={j ? 161 : 137} fill="var(--muted)" fontSize="16">
                  {mean === n ? 'Exact' : (mean > n ? '+' : '') + display(mean - n)}
                </text>
              </g>
            )
          })}
          <circle cx="280" cy="143" r="56" fill="var(--deep)" opacity=".09" />
          <circle cx="280" cy="143" r="46" fill="var(--accent)" />
          <text x="280" y="151" fontSize="28" fontWeight="680" fill="#fff">
            {display(mean)}
          </text>
          <text x="280" y="219" fontSize="17" fill="var(--muted)">
            (4 + {value}) ÷ 2
          </text>
        </svg>
      </SpatialStage>
      <div className="sensorCompare">
        <div role="group" aria-label="Compare sensor readings">
          {[4, 6, 10].map((n) => (
            <button key={n} aria-pressed={value === n} onClick={() => adjust(n)}>
              {n === 4 ? 'Same' : n === 6 ? 'Close' : 'Far apart'}
            </button>
          ))}
        </div>
        <strong>
          Mean squared error <b>{display(loss)}</b>
        </strong>
      </div>
    </div>
  )
}
