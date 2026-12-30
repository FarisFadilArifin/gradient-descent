import type { Scene } from './codeWalks'
import { WalkPlot } from './WalkPlot'

const blue = 'var(--cw-blue)',
  teal = 'var(--cw-teal)',
  orange = 'var(--cw-orange)',
  ink = 'var(--ink)',
  muted = 'var(--muted)',
  grid = 'var(--cw-grid)'
type DrawingProps = { scene: Scene; step: number }

function Point({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g>
      <circle cx={x} cy={y} r="12" fill={color} opacity=".15" />
      <circle cx={x} cy={y} r="6" fill={color} stroke="var(--paper)" strokeWidth="2" />
    </g>
  )
}

function Apple({
  x,
  y,
  scale = 1,
  color = '#f45542',
}: {
  x: number
  y: number
  scale?: number
  color?: string
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + scale + ')'}>
      <ellipse cy="32" rx="30" ry="5" fill={ink} opacity=".08" />
      <path
        d="M0 -15 Q4 -27 -3 -36"
        fill="none"
        stroke="#985934"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M1 -26 Q3 -45 27 -42 Q19 -24 1 -26" fill="#16ae86" />
      <path
        d="M0 -20 C44 -41 37 19 16 30 Q9 34 0 30 Q-9 34 -16 30 C-37 19 -44 -41 0 -20Z"
        fill={color}
      />
      <path
        d="M-21 22 Q15 37 26 -20 Q40 -7 23 22 Q16 37 0 30 Q-15 35 -21 22"
        fill="#691221"
        opacity=".26"
      />
      <path
        d="M-21 1 Q-22 -10 -13 -13"
        fill="none"
        stroke="#ffb18a"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </g>
  )
}

function Drawing({ scene: s, step: k }: DrawingProps) {
  switch (s.kind) {
    case 'plot':
      return <WalkPlot plot={s} step={k} />
    case 'apple': {
      const large = s.grams >= 150
      const x = 28 + (s.grams - 100) * 2.64
      return (
        <>
          <Apple x={x} y={58} scale={0.85} />
          <text x={x} y="105" fill={blue}>
            {s.grams} g
          </text>
          <rect x="28" y="116" width="264" height="8" rx="4" fill={grid} />
          {k >= 1 && (
            <>
              <path d="M160 120H292" stroke={teal} strokeWidth="8" strokeLinecap="round" />
              <path d="M160 107v25" stroke={ink} strokeWidth="2" strokeDasharray="3 2" />
              <text x="160" y="147">
                150 g
              </text>
            </>
          )}
          {[100, 200].map((n, i) => (
            <text key={n} x={28 + 264 * i} y="147" fill={muted}>
              {n} g
            </text>
          ))}
          <Point x={x} y={120} color={blue} />
          <text x="76" y="178" fill={blue}>
            Guess {k >= 2 ? (large ? 'Large' : 'Small') : '?'}
          </text>
          <text x="244" y="178" fill={teal}>
            Label {k >= 3 ? (s.actual ? 'Large' : 'Small') : '?'}
          </text>
          {k >= 4 && (
            <text x="160" y="178" fontSize="20" fill={s.actual === large ? teal : orange}>
              {s.actual === large ? '=' : '≠'}
            </text>
          )}
        </>
      )
    }
    case 'receipts': {
      const unique = [...new Set(s.ids)].sort()
      return (
        <>
          <text x="56" y="20" fill={muted}>
            Inbox
          </text>
          <text x="176" y="20" fill={muted}>
            Orders
          </text>
          <text x="278" y="20" fill={muted}>
            Sales
          </text>
          {s.ids.map((id, i) => {
            const y = 54 + i * 50,
              color = id === 'A' ? blue : teal
            const target = unique.length === 1 ? 104 : id === 'A' ? 73 : 135
            return (
              <g key={i}>
                <rect
                  x="10"
                  y={y - 18}
                  rx="7"
                  width="92"
                  height="36"
                  fill="var(--paper)"
                  stroke={grid}
                />
                <path d={'M42 ' + (y - 17) + 'v34'} stroke={grid} strokeDasharray="3 2" />
                <text x="26" y={y + 5} fill={color}>
                  {id}
                </text>
                <text x="72" y={y + 5}>
                  {k > 0 ? '$' + s.prices[id] : '?'}
                </text>
                <path
                  d={'M103 ' + y + ' C128 ' + y + ' 122 ' + target + ' 145 ' + target}
                  stroke={k >= 2 ? color : grid}
                  strokeWidth="2"
                  fill="none"
                  strokeDasharray={s.ids.indexOf(id) !== i ? '4 3' : undefined}
                />
              </g>
            )
          })}
          {unique.map((id) => {
            const y = unique.length === 1 ? 104 : id === 'A' ? 73 : 135,
              color = id === 'A' ? blue : teal
            return (
              <g key={id}>
                <rect x="145" y={y - 17} rx="8" width="63" height="34" fill={k >= 2 ? color : grid} />
                <text x="176" y={y + 5} fill={k >= 2 ? 'var(--cw-on)' : muted}>
                  {k >= 3 ? id + ' $' + s.prices[id] : k >= 2 ? id : '?'}
                </text>
                <path
                  d={'M208 ' + y + ' Q233 ' + y + ' 245 104'}
                  stroke={k >= 4 ? teal : grid}
                  fill="none"
                  strokeWidth="2"
                />
              </g>
            )
          })}
          <circle
            cx="277"
            cy="104"
            r="32"
            fill="var(--paper)"
            stroke={k >= 4 ? teal : grid}
            strokeWidth="2"
          />
          <text x="277" y="110" fontSize="18" fill={teal}>
            {k >= 4 ? '$' + unique.reduce((a, id) => a + s.prices[id], 0) : '?'}
          </text>
        </>
      )
    }
    case 'loss': {
      const x = (w: number) => 160 + 47 * w,
        y = (w: number) => 158 - 20 * w * w
      const end = x(s.target),
        targetY = y(s.target)
      return (
        <>
          {[0, 2, 4, 6].map((t) => (
            <path key={t} d={'M24 ' + (158 - t * 20) + 'H296'} stroke={grid} strokeDasharray="3 4" />
          ))}
          <path d="M160 21V158" stroke={grid} />
          <path
            d="M37.8 22.8 Q160 293.2 282.2 22.8"
            fill="none"
            stroke={blue}
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <text x="160" y="18" fill={k === 5 ? orange : muted}>
            Loss = w²{k === 5 && ' = ' + (s.target ** 2).toFixed(2)}
          </text>
          {[-2, -1, 0, 1, 2]
            .filter((w) => k < 3 || Math.abs(x(w) - end) > 30)
            .map((w) => (
              <text key={w} x={x(w)} y="183" fill={muted}>
                {w}
              </text>
            ))}
          {k === 2 && (
            <path d="M216.4 142L286.9 22" stroke={orange} strokeWidth="2.5" strokeLinecap="round" />
          )}
          {k >= 3 && (
            <>
              <path
                d={'M254 78 Q' + (end + 254) / 2 + ' 22 ' + end + ' ' + targetY}
                fill="none"
                stroke={orange}
                strokeDasharray="5 4"
                strokeWidth="2.5"
              />
              <path d={'M' + end + ' ' + targetY + 'V159'} stroke={orange} strokeDasharray="3 3" />
              {k >= 4 ? (
                <Point x={end} y={targetY} color={orange} />
              ) : (
                <circle
                  cx={end}
                  cy={targetY}
                  r="6"
                  fill="var(--paper)"
                  stroke={orange}
                  strokeWidth="2"
                />
              )}
              <text x={end} y="183" fill={orange}>
                {k >= 4 ? s.target : '?'}
              </text>
            </>
          )}
          <Point x={254} y={78} color={blue} />
          <text x="276" y="100" fill={blue}>
            Start
          </text>
          {k === 1 && (
            <text x="160" y="80" fill={orange}>
              Rate {Number(((2 - s.target) / 4).toFixed(1))}
            </text>
          )}
          {k === 2 && (
            <text x="156" y="81" fill={orange}>
              Slope +4
            </text>
          )}
        </>
      )
    }
    case 'rent': {
      const x = 34 + 3.65 * s.area,
        y = 166 - 0.068 * s.rent
      return (
        <>
          <path d="M34 19V166H303" stroke={muted} opacity=".6" fill="none" />
          {[500, 1000, 1500, 2000].map((v) => (
            <path key={v} d={'M34 ' + (166 - 0.068 * v) + 'H303'} stroke={grid} strokeDasharray="4 4" />
          ))}
          <path d={'M' + x + ' 64V166'} stroke={orange} strokeDasharray="4 4" />
          <text x="94" y="23" fill={muted}>
            Monthly rent
          </text>
          {k >= 1 && (
            <>
              <Point x={34} y={145.6} color={blue} />
              <text x="66" y="156" fill={blue}>
                $300
              </text>
            </>
          )}
          {k >= 2 && <path d="M34 145.6L289.5 40.88" stroke={blue} strokeWidth="3" />}
          {k >= 3 && (
            <>
              <Point x={x} y={y} color={blue} />
              <text x={x - 12} y={y + (s.rent > 1500 ? -13 : 25)} fill={blue}>
                ${s.rent}
              </text>
            </>
          )}
          <Point x={x} y={64} color={orange} />
          <text x="76" y="58" fill={orange}>
            $1,500
          </text>
          <text x={x} y="186">
            {s.area} m²
          </text>
          {k >= 4 && (
            <>
              <path d={'M' + x + ' 64V' + y} stroke={orange} strokeWidth="3" />
              <text x="84" y="91" fill={orange}>
                Gap {1500 - s.rent}
              </text>
            </>
          )}
        </>
      )
    }
    case 'alarms': {
      const ratio = s.hits / (s.hits + s.falseAlarms)
      return (
        <>
          {[s.bad, 10000 - s.bad].map((n, i) => {
            const color = i ? orange : teal
            return (
              <g key={i}>
                <text x={80 + 160 * i} y="24" fill={k >= i ? ink : muted}>
                  {k >= i ? n : '?'} {i ? 'good' : 'faulty'}
                </text>
                <path
                  d={'M' + (80 + 160 * i) + ' 34v19'}
                  stroke={k >= i + 2 ? color : grid}
                  strokeWidth="2"
                />
                <rect
                  x={17 + 160 * i}
                  y="53"
                  width="126"
                  height="40"
                  rx="10"
                  fill={k >= i + 2 ? color : grid}
                />
                <text x={80 + 160 * i} y="78" fill={k >= i + 2 ? 'var(--cw-on)' : muted}>
                  {k >= i + 2 ? (i ? s.falseAlarms : s.hits) : '?'} {i ? 'false' : 'true'}
                </text>
                <path
                  d={'M' + (80 + 160 * i) + ' 93v19'}
                  stroke={k >= i + 2 ? color : grid}
                  strokeWidth="2"
                />
              </g>
            )
          })}
          <rect x="16" y="112" width="288" height="26" rx="6" fill={k >= 3 ? orange : grid} />
          {k >= 3 && <rect x="16" y="112" width={288 * ratio} height="26" rx="6" fill={teal} />}
          <text x="160" y="170" fill={k >= 4 ? teal : muted}>
            {k >= 4 ? (100 * ratio).toFixed(1) + '% of alarms are real' : 'All scanner alarms'}
          </text>
        </>
      )
    }
    case 'neuron': {
      const active = s.z > 0
      const strength = Math.max(0, s.z)
      return (
        <>
          <path d="M69 95H285" stroke={grid} strokeWidth="6" strokeLinecap="round" />
          <path d="M65 95h61" stroke={blue} strokeWidth={2 + s.red * 6} />
          <Apple
            x={46}
            y={93}
            scale={0.8}
            color={s.red < 0.4 ? '#98bb42' : s.red < 0.7 ? '#ff9e37' : '#f45542'}
          />
          <text x="49" y="150" fill={blue}>
            x = {s.red}
          </text>
          <text x="93" y="76" fill={blue}>
            {k > 0 ? '× 2' : '× ?'}
          </text>
          <circle
            cx="159"
            cy="95"
            r="33"
            fill="var(--paper)"
            stroke={k >= 3 ? blue : grid}
            strokeWidth="2.5"
          />
          <path d="M159 38v23" stroke={k >= 2 ? orange : grid} strokeWidth="3" />
          <text x="159" y="27" fill={orange}>
            {k >= 2 ? 'Bias −0.5' : 'Bias'}
          </text>
          <text x="159" y="101" fontSize="18" fill={blue}>
            {k >= 3 ? s.z : 'z'}
          </text>
          <text x="159" y="150">
            Weighted sum
          </text>
          {k >= 4 && active && <path d="M192 95h92" stroke={teal} strokeWidth={4 + strength * 4} />}
          <rect
            x="220"
            y="65"
            width="12"
            height="60"
            rx="5"
            fill={k < 4 ? grid : active ? teal : orange}
          />
          <text x="226" y="52" fill={k < 4 ? muted : active ? teal : orange}>
            ReLU
          </text>
          <Point x={282} y={95} color={k < 4 ? muted : active ? teal : orange} />
          <text x="278" y="126" fontSize="16" fill={k < 4 ? muted : active ? teal : orange}>
            {k >= 4 ? strength : '?'}
          </text>
          <text x="160" y="179" fill={muted}>
            {k >= 4 ? (active ? 'Gate open' : 'Gate closed') : 'Input → sum → gate'}
          </text>
        </>
      )
    }
    case 'edge': {
      const delta = s.row[2] - s.row[0]
      return (
        <>
          <text x="69" y="24">
            Pixels
          </text>
          <text x="203" y="24">
            Filter
          </text>
          <text x="287" y="24">
            Sum
          </text>
          {[0, 1, 2].map((i) => (
            <g key={i}>
              {s.row.map((v, j) => {
                const lit = k === 1 ? j === 0 : k === 2 ? j === 2 : k >= 3 && j !== 1
                const color = j === 0 ? orange : blue
                return (
                  <g key={j}>
                    <rect
                      x={10 + j * 40}
                      y={36 + i * 40}
                      width="37"
                      height="37"
                      rx="5"
                      fill={v ? '#fff' : '#24314b'}
                      stroke={lit ? color : grid}
                      strokeWidth={lit ? 3 : 1}
                    />
                    <text x={28 + j * 40} y={60 + i * 40} fill={v ? '#17264c' : 'white'}>
                      {v}
                    </text>
                    <rect
                      x={150 + j * 36}
                      y={38 + i * 40}
                      width="33"
                      height="33"
                      rx="5"
                      fill={lit ? color : grid}
                    />
                    <text x={166 + j * 36} y={60 + i * 40} fill={lit ? 'var(--cw-on)' : muted}>
                      {j - 1}
                    </text>
                  </g>
                )
              })}
              <text x="287" y={60 + 40 * i} fill={k >= 3 ? teal : muted}>
                {k >= 3 ? delta : '?'}
              </text>
            </g>
          ))}
          <text x="160" y="182" fill={k >= 4 ? teal : muted}>
            {k >= 4
              ? 'Edge response = ' + delta * 3
              : k === 3
                ? 'Right − left = ' + delta
                : 'Compare the two sides'}
          </text>
        </>
      )
    }
    case 'attention': {
      return (
        <>
          {[s.share, 1 - s.share].map((part, i) => {
            const y = i ? 134 : 51,
              color = i ? blue : orange
            return (
              <g key={i}>
                <rect
                  x="8"
                  y={y - 21}
                  width="90"
                  height="42"
                  rx="12"
                  fill="var(--paper)"
                  stroke={color}
                  strokeWidth="1.7"
                />
                <text x="53" y={y + 5} fill={color}>
                  {i ? 'Snow −1' : 'Fire +1'}
                </text>
                <path
                  d={'M98 ' + y + ' C166 ' + y + ' 169 92 233 92'}
                  stroke={k >= 3 ? color : grid}
                  strokeWidth={k >= 3 ? 3 + part * 10 : 4}
                  fill="none"
                />
                <text x="161" y={i ? 157 : 39} fill={color}>
                  {k >= 3
                    ? Math.round(part * 100) + '%'
                    : k === 2
                      ? i
                        ? '1'
                        : Math.exp(s.score).toFixed(2)
                      : k === 1
                        ? 'Score ' + (i ? 0 : s.score)
                        : '?'}
                </text>
              </g>
            )
          })}
          <circle
            cx="270"
            cy="92"
            r="38"
            fill="var(--paper)"
            stroke={k >= 4 ? teal : grid}
            strokeWidth="3"
          />
          <text x="270" y="97" fontSize="16">
            felt
          </text>
          <text x="270" y="157" fill={teal}>
            {k >= 4 ? (2 * s.share - 1).toFixed(2) : '?'}
          </text>
          <text x="160" y="184" fill={muted}>
            We saw … and felt ___
          </text>
        </>
      )
    }
    case 'mask': {
      return (
        <>
          <text x="49" y="22" fill={muted}>
            Reader
          </text>
          {s.tokens.map((word, i) => (
            <g key={word}>
              <text x={118 + i * 53} y="22" fill={k >= 4 && i === 3 ? orange : ink}>
                {word}
              </text>
              <text x="49" y={55 + i * 38} fill={k >= 2 && i === s.i ? blue : muted}>
                {word}
              </text>
              {s.tokens.map((token, j) => {
                const active = k >= 2 && i === s.i
                const canSee = j <= i
                const reveal = k >= 3 || !active
                return (
                  <g key={token}>
                    <rect
                      x={94 + j * 53}
                      y={34 + i * 38}
                      width="48"
                      height="32"
                      rx="6"
                      fill={canSee && k >= 1 ? (active && reveal ? blue : 'var(--cw-pale)') : grid}
                      stroke={k >= 4 && j === 3 && active ? orange : active ? blue : 'none'}
                      strokeWidth="2"
                    />
                    <text
                      x={118 + j * 53}
                      y={55 + i * 38}
                      fontSize="16"
                      fill={active && canSee && reveal ? 'var(--cw-on)' : canSee ? blue : muted}
                    >
                      {k === 0 || !reveal ? '?' : canSee ? '✓' : '×'}
                    </text>
                  </g>
                )
              })}
            </g>
          ))}
        </>
      )
    }
  }
}

export function CodeDiagram(props: DrawingProps) {
  return (
    <svg className="cwDrawing" viewBox="0 0 320 196" aria-hidden="true" focusable="false">
      <Drawing {...props} />
    </svg>
  )
}
