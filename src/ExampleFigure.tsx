import type { Example } from './examples'
import { useId, type CSSProperties, type ReactNode } from 'react'
const sky = 'var(--plotSky,#80e2ff)',
  violet = 'var(--plotAccent,#c1adff)',
  mint = 'var(--plotMint,#8feadc)',
  dim = 'var(--plotDim,#545574)'
const seq = (n: number) => Array.from({ length: n }, (_, i) => i)
const label = (x: number, y: number, t: ReactNode, active = false, size = 17) => (
  <text
    x={x}
    y={y}
    fill={active ? 'var(--plotInk,#ffffff)' : 'var(--plotText,#bcc0db)'}
    fontSize={size}
    fontWeight={active ? 600 : 400}
  >
    {t}
  </text>
)
function wire(x: number, y: number, u: number, v: number, active: boolean, reverse = false) {
  const path =
    'M' + x + ' ' + y + ' C' + (x + u) / 2 + ' ' + y + ' ' + (x + u) / 2 + ' ' + v + ' ' + u + ' ' + v
  return (
    <>
      <path d={path} stroke={active ? violet : dim} fill="none" strokeWidth={active ? 2.4 : 1.4} />
      {active && (
        <path
          d={path}
          className="sparkLine"
          pathLength="100"
          style={{ animationDirection: reverse ? 'reverse' : 'normal' }}
        />
      )}
    </>
  )
}
function dot(x: number, y: number, r: number, active: boolean) {
  return (
    <g>
      {active && <circle cx={x} cy={y} r={r + 5} className="echo" fill="none" stroke={sky} />}
      <circle
        cx={x}
        cy={y}
        r={r}
        stroke={active ? sky : 'var(--plotDim,#767caa)'}
        strokeWidth={active ? 2 : 1}
        fill={active ? 'var(--node)' : 'var(--plotBox,#23253e)'}
      />
    </g>
  )
}
type Props = { data: Example; s: number; slug: string; input?: number; predicting?: boolean }
// Comparison questions need all the bars. For forecasting questions keep the
// unknown value off the chart until the learner has made a choice.
function concealFuture({ slug, predicting }: Props) {
  return (
    predicting &&
    [
      'experiments',
      'gradient-boosting',
      'regularization',
      'optimizers',
      'recommender',
      'neighbor-scores',
      'evaluation',
      'ranking',
    ].includes(slug)
  )
}
function Plot(props: Props) {
  const {
    data: { frames, kind },
    s,
  } = props
  const last = concealFuture(props) ? s : 3
  const values = frames.map((r) => Number(r[1])),
    lo = Math.min(0, ...values),
    hi = Math.max(0, ...values)
  const y = (x: number) => 206 - (159 * (x - lo)) / (hi - lo || 1)
  const x = (i: number) => 75 + i * 130,
    base = y(0)
  const points = values
    .slice(0, last + 1)
    .map((v, i) => x(i) + ',' + y(v))
    .join(' ')
  return (
    <>
      {seq(5).map((i) => (
        <path
          key={i}
          d={'M20 ' + (47 + i * 39.75) + 'h500'}
          stroke="var(--plotGrid,#2b405e)"
          strokeDasharray="3 6"
        />
      ))}
      <path d={'M20 ' + base + 'h500'} stroke="#58718c" />
      {kind === 'trend' && (
        <>
          <polygon
            points={x(0) + ',' + base + ' ' + points + ' ' + x(last) + ',' + base}
            fill="var(--fade)"
          />
          <polyline points={points} stroke={violet} strokeWidth={3} fill="none" />
          <polyline points={points} className="sparkLine" pathLength="100" />
        </>
      )}
      {frames.map(([name, v], i) => {
        if (i > last)
          return (
            <g key={i}>
              {label(x(i), 145, '?', false, 30)}
              {label(x(i), 254, name, false, 16)}
            </g>
          )
        const top = y(values[i]),
          a = i === s
        return (
          <g key={i}>
            {kind === 'trend' ? (
              dot(x(i), top, a ? 9 : 5, a)
            ) : (
              <rect
                className="rise"
                style={{ transformOrigin: x(i) + 'px ' + base + 'px' }}
                x={x(i) - 35}
                width="70"
                rx="5"
                y={Math.min(base, top)}
                height={Math.max(1, Math.abs(top - base))}
                fill={a ? 'var(--bar)' : values[i] < 0 ? '#b96777' : 'var(--fade)'}
                stroke={a ? sky : 'var(--plotDim,#7268ad)'}
              />
            )}
            {label(x(i), values[i] < 0 ? top + 23 : top - 17, v, a, 21)}
            {label(x(i), 254, name, a, 16)}
          </g>
        )
      })}
    </>
  )
}
function LinkDiagram(props: Props) {
  const {
    data: { frames, kind },
    s,
  } = props
  const net = kind === 'net',
    tokens = kind === 'tokens'
  const y = (i: number) => (net ? 132 : tokens ? 130 + (i % 2 === 0 ? -32 : 32) : 130)
  const x = (i: number) => 66 + i * 136
  const layers = net ? [2, 4, 3, 1] : [1, 1, 1, 1]
  const row = (i: number, j: number) => y(i) + (j - (layers[i] - 1) / 2) * 40
  return (
    <>
      {seq(3).map((i) => (
        <g key={i}>
          {seq(layers[i]).map((a) =>
            seq(layers[i + 1]).map((b) => (
              <g key={a + '-' + b}>
                {wire(x(i), row(i, a), x(i + 1), row(i + 1, b), i === Math.max(0, s - 1))}
              </g>
            )),
          )}
        </g>
      ))}
      {frames.map(([name, v], i) => {
        const a = i === s
        return (
          <g key={i}>
            {tokens ? (
              <rect
                x={x(i) - 55}
                y={y(i) - 31}
                width="110"
                height="62"
                rx="12"
                stroke={a ? sky : dim}
                fill={a ? 'var(--node)' : 'var(--plotBox,#23253e)'}
              />
            ) : (
              seq(layers[i]).map((j) => <g key={j}>{dot(x(i), row(i, j), net ? 13 : 47, a)}</g>)
            )}
            {label(
              x(i),
              net ? 31 : y(i) + 7,
              concealFuture(props) && i > s ? '?' : v,
              a,
              String(v).length > 5 ? 16 : 22,
            )}
            {label(x(i), 245, name, a, 16)}
          </g>
        )
      })}
    </>
  )
}
function Tree({ slug, s, data: { frames } }: Props) {
  const split = slug === 'trees'
  const leaves = slug === 'alpha-beta' ? ['3', '5', '2', '?'] : ['+5', '−4', '+1', '+2']
  return (
    <>
      {[0, 1].map((i) => (
        <g key={i}>
          {wire(270, 40, 142 + 256 * i, 128, s === i + 1 || s === 3)}
          {!split &&
            [0, 1].map((j) => {
              const k = i * 2 + j,
                u = 80 + 124 * j + i * 256
              const cut = slug === 'alpha-beta' && k === 3
              return (
                <g key={j} opacity={cut ? 0.35 : 1}>
                  {wire(142 + 256 * i, 128, u, 235, !cut && s === i + 1)}
                  {dot(u, 235, 27, false)}
                  {label(u, 242, leaves[k], s === i + 1, 20)}
                </g>
              )
            })}
          {dot(142 + 256 * i, 128, 35, s === i + 1)}
          {label(142 + 256 * i, 135, frames[i + 1][1], true, 19)}
          {label(142 + 256 * i, 79, frames[i + 1][0], s === i + 1)}
        </g>
      ))}
      {dot(270, 40, 34, s === 0 || s === 3)}
      {label(270, 47, s === 3 && !split ? frames[3][1] : frames[0][1], true, 20)}
      {split && (
        <>
          {label(142, 205, '3 cancel · 1 stays')}
          {label(398, 205, '1 cancels · 5 stay')}
          {label(270, 255, 'Gini gain ≈ 0.163', s === 3, 21)}
        </>
      )}
    </>
  )
}
function Board({ s, slug }: Props) {
  const pin = slug === 'chess-engine',
    side = 31
  const pieces = pin
    ? [
        ['e1', '♔'],
        ['g8', '♚'],
        ['e8', '♜'],
        [s === 1 || s === 2 ? 'f2' : 'e2', '♖'],
      ]
    : [
        ['g1', '♔'],
        ['g8', '♚'],
        ['g2', '♙'],
        ['g7', '♟'],
        [s < 2 ? 'e6' : 'd5', '♟'],
        ...(s === 0
          ? [
              ['d5', '♜'],
              ['d1', '♕'],
            ]
          : s === 1
            ? [['d5', '♕']]
            : []),
      ]
  const file = (p: string) => 146 + (p.charCodeAt(0) - 97 + 0.5) * side
  const rank = (p: string) => 12 + (8.5 - Number(p[1])) * side
  const [from, to] = pin
    ? s === 2
      ? ['e8', 'e1']
      : s === 3
        ? ['f2', 'e2']
        : ['e2', 'f2']
    : s <= 1
      ? ['d1', 'd5']
      : ['e6', 'd5']
  const d = 'M' + file(from) + ' ' + rank(from) + ' L' + file(to) + ' ' + rank(to)
  return (
    <>
      {seq(64).map((i) => (
        <rect
          key={i}
          x={146 + (i % 8) * side}
          y={12 + Math.floor(i / 8) * side}
          width={side}
          height={side}
          fill={(i + Math.floor(i / 8)) % 2 ? '#304c70' : '#567ca0'}
        />
      ))}
      <path d={d} stroke={pin && s === 2 ? '#ff9876' : sky} strokeWidth="10" opacity=".8" />
      <path d={d} pathLength="100" className="sparkLine" />
      {pieces.map(([p, c]) => (
        <text
          key={p}
          x={file(p)}
          y={rank(p) + 10}
          fontSize={28}
          fontFamily="Segoe UI Symbol, DejaVu Sans, serif"
          fill={'♔♕♖♙'.includes(c) ? 'white' : '#060c14'}
        >
          {c}
        </text>
      ))}
      {label(76, 125, from, true, 24)}
      {label(463, 125, to, true, 24)}
      {label(270, 284, pin && s === 2 ? 'Exposed king' : framesCaption(s, pin), true)}
    </>
  )
}
function framesCaption(s: number, pin: boolean) {
  return pin ? ['Shield', 'Trial move', 'Check', 'Restored'][s] : ['Before', 'Qxd5', 'exd5', 'After'][s]
}
function Patch({ s }: Props) {
  return (
    <>
      {[
        [0, 0, 1],
        [-1, 0, 1],
        [0, 0, 1],
      ].map((r, i) => (
        <g key={i}>
          {seq(9).map((j) => {
            const x = 23 + i * 184 + (j % 3) * 43,
              y = 64 + Math.floor(j / 3) * 43
            return (
              <g key={j}>
                <rect
                  x={x}
                  y={y}
                  width={41}
                  height={41}
                  rx={4}
                  fill={
                    r[j % 3] === 0
                      ? 'var(--plotBox,#1e324f)'
                      : r[j % 3] < 0
                        ? 'var(--plotOther,#6c56b2)'
                        : 'var(--plotNodeEdge,#1971bd)'
                  }
                  stroke={i === s || s === 3 ? sky : dim}
                />
                {label(x + 20, y + 27, r[j % 3], true, 19)}
              </g>
            )
          })}
          {label(87 + i * 184, 230, ['Patch', 'Kernel', 'Products'][i], s === i)}
          {i < 2 && label(180 + i * 184, 136, i === 0 ? '×' : '=', true, 25)}
        </g>
      ))}
      {s === 3 && label(270, 273, 'Sum = 3', true, 22)}
    </>
  )
}
function Bivariate({ s }: Props) {
  return (
    <g transform="translate(270 142)">
      <path d="M-210 0H210M0 -128V125" stroke="#536e8d" />
      <circle r="100" fill="none" stroke="#5e769c" strokeDasharray="5 6" />
      <ellipse rx="160" ry="37" transform="rotate(-32)" fill="#3983e42c" stroke={sky} />
      {seq(62).map((i) => {
        const r = 140 * Math.cos(i * 2.7) * Math.sin(i * 0.38)
        return <circle key={i} cx={r} cy={-r * 0.62 + 22 * Math.sin(i * 3.2)} r="3" fill="#638fcb" />
      })}
      {wire(0, 0, 64, s === 0 ? 0 : 64, true)}
      {dot(64, s === 0 ? 0 : 64, 8, true)}
      {label(130, 95, s === 0 ? 'Heat +1' : '(+1, −1)', true)}
      {label(-116, -94, 'ρ = 0.9', true)}
    </g>
  )
}
function Signal({ input = 0.9, s }: Props) {
  const vals = [0, 0.1, 0.2, input, 0.3, 0]
  return (
    <>
      <rect
        x={22 + s * 90}
        width="225"
        height="213"
        y="15"
        rx="8"
        stroke={sky}
        fill="#1764ae38"
        style={{ transition: 'x .4s' }}
      />
      <polyline
        points={vals.map((v, i) => 45 + i * 90 + ',' + (201 - v * 148)).join(' ')}
        fill="none"
        stroke={sky}
        strokeWidth="3"
      />
      {vals.map((v, i) => (
        <g key={i}>
          {dot(45 + i * 90, 201 - v * 148, 7, i === s || i === s + 2)}
          {label(45 + i * 90, 179 - v * 148, v, true)}
          {label(45 + i * 90, 255, ['−1', '0', '+1'][i - s] ?? '', true, 22)}
        </g>
      ))}
    </>
  )
}
function Graph({ input = 8, s }: Props) {
  return (
    <>
      {[
        [91, 53],
        [91, 222],
      ].map(([x, y], i) => (
        <g key={i}>
          {wire(x, y, 298, 137, s === 1 || s === 2)}
          {dot(x, y, 40, s === 1 && !i)}
          {label(x, y + 7, i ? 'C · 4' : 'B · ' + input, true)}
        </g>
      ))}
      {wire(298, 137, 466, 137, s === 3)}
      {dot(298, 137, 44, s === 0 || s === 2)}
      {dot(466, 137, 44, s === 3)}
      {label(298, 145, s === 2 ? (input + 4) / 2 : 'A · 2', true, 20)}
      {label(466, 145, Number((2 + input / 4).toFixed(3)), true, 19)}
      {label(298, 214, s === 2 ? 'Mean' : 'Center')}
      {label(466, 214, 'Updated')}
    </>
  )
}
function Distribution({ s, data: { frames }, input = 1 }: Props) {
  const x = (e: number) => 270 + e * 69
  const y = (e: number) => 205 - 145 * Math.exp(-0.5 * e * e)
  const line = seq(121)
    .map((i) => x(i / 20 - 3) + ',' + y(i / 20 - 3))
    .join(' ')
  const mark = s === 0 ? 0 : input
  return (
    <>
      <polygon points={'63,205 ' + line + ' 477,205'} fill="#236cab55" />
      <polyline points={line} fill="none" stroke={sky} strokeWidth="3" />
      <path d="M35 205H505 M270 48V205" stroke={dim} strokeDasharray="5 4" />
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => (
        <g key={i}>{label(x(i), 232, s === 1 ? i : 1 + 0.5 * i, i === mark)}</g>
      ))}
      <path d={'M' + x(mark) + ' 205V' + y(mark)} stroke={violet} strokeWidth={3} />
      {dot(x(mark), y(mark), 8, true)}
      {label(270, 27, s === 1 ? 'Standard normal noise' : 'Posterior · μ = 1, σ = 0.5', true, 19)}
      {label(270, 273, frames[s][0] + ' = ' + frames[s][1], true, 21)}
    </>
  )
}
function Denoising({ s, input = 0.3 }: Props) {
  // The same fixed noise realization is used for all four plots.
  const samples = seq(45).map((i) => {
    const clean = 0.8 * Math.cos((i - 22) * 0.28)
    const noise = i === 22 ? 0.5 : 0.76 * Math.sin(i * 21.1) * Math.cos(i * 9.31)
    const noisy = 0.8 * clean + 0.6 * noise
    const predicted = noise + (input - 0.5) * Math.cos((i - 22) * 2.3)
    return [clean, noisy, predicted, (noisy - 0.6 * predicted) / 0.8]
  })
  const points = (j: number) => samples.map((a, i) => 28 + i * 11 + ',' + (143 - 53 * a[j])).join(' ')
  return (
    <>
      <path d="M28 143H512 M270 49V238" stroke={dim} strokeDasharray="5 5" />
      <polyline points={points(0)} stroke={violet} fill="none" strokeDasharray="4 4" strokeWidth={2} />
      <polyline points={points(s)} stroke={sky} strokeWidth={3} fill="none" />
      <polyline points={points(s)} pathLength="100" className="sparkLine" />
      {dot(270, 143 - samples[22][s] * 53, 7, true)}
      {label(
        270,
        22,
        ['Original signal', 'Signal + noise', 'Predicted noise', 'Clean estimate'][s],
        true,
        19,
      )}
      {label(270, 269, 'Center sample · ' + Number(samples[22][s].toFixed(3)), true, 21)}
    </>
  )
}
function Gates({ s, data: { frames }, input = 0.85 }: Props) {
  const names = ['Old memory', '× ' + input, '+ 0.1', 'Output']
  return (
    <>
      {seq(3).map((i) => (
        <g key={i}>{wire(60 + i * 140, 112, 200 + i * 140, 112, i === Math.max(0, s - 1))}</g>
      ))}
      {seq(4).map((i) => (
        <g key={i}>
          {dot(60 + i * 140, 112, 42, i === s)}
          {label(60 + i * 140, 119, frames[i][1], true, 20)}
          {label(60 + i * 140, 41, names[i], i === s)}
        </g>
      ))}
      {wire(200, 216, 200, 155, s === 1)}
      {wire(340, 216, 340, 155, s === 2)}
      {wire(480, 216, 480, 155, s === 3)}
      {label(200, 241, 'Forget', s === 1)}
      {label(340, 241, 'Write', s === 2)}
      {label(480, 241, 'Expose', s === 3)}
      {label(200, 267, input, s === 1)}
      {label(340, 267, '0.25 × 0.4', s === 2)}
      {label(480, 267, '0.75', s === 3)}
    </>
  )
}
function Bottleneck({ s, input = 6 }: Props) {
  const z = Number(((4 + input) / 2).toFixed(3))
  return (
    <>
      {[4, input].map((n, i) => (
        <g key={i}>
          {wire(82, 84 + 124 * i, 270, 146, s <= 1)}
          {wire(270, 146, 458, 84 + 124 * i, s >= 2)}
          {dot(82, 84 + 124 * i, 33, s === 0)}
          {label(82, 91 + 124 * i, n, true, 20)}
          {dot(458, 84 + 124 * i, 33, s === 2)}
          {label(458, 91 + 124 * i, z, true, 20)}
          {s === 3 && label(366, 73 + i * 146, 'Δ ' + Number((n - z).toFixed(2)), true)}
        </g>
      ))}
      {dot(270, 146, 42, s === 1)}
      {label(270, 153, z, true, 21)}
      {label(82, 26, 'Input', s === 0)}
      {label(270, 67, 'Latent', s === 1)}
      {label(458, 26, 'Decoded', s === 2)}
      {label(270, 276, '2 → 1 → 2', true, 20)}
    </>
  )
}
function Chances({ s, input = 2, slug }: Props) {
  const policy = slug === 'policy-gradient',
    contrast = slug === 'contrastive'
  const p =
    1 / (1 + Math.exp(-(policy ? (s < 3 ? 0 : 0.2 * (input - 1)) : contrast ? 0.6 / input : input - 1)))
  const names = policy
    ? ['Left', 'Right']
    : contrast
      ? ['Same word', 'Other word']
      : ['Relevant', 'Other']
  return (
    <>
      {label(
        270,
        31,
        policy
          ? s < 3
            ? 'Before the update'
            : 'After the update'
          : contrast
            ? 'Temperature = ' + input
            : 'Probability of a match',
        true,
        20,
      )}
      {[p, 1 - p].map((value, i) => (
        <g key={i} transform={'translate(38 ' + (80 + i * 110) + ')'}>
          <text fill="var(--plotText,#e1edff)" textAnchor="start" fontSize="19">
            {names[i]}
          </text>
          <text textAnchor="end" x="464" fill={i ? violet : sky} fontSize="21">
            {(100 * value).toFixed(1)}%
          </text>
          <rect y="14" width="464" height="37" fill="var(--plotBox,#233a58)" rx="5" />
          <rect
            y="14"
            width={464 * value}
            height="37"
            fill={i ? violet : sky}
            rx="5"
            className="expandBar"
          />
        </g>
      ))}
    </>
  )
}
function orderRow(x: number, y: number, name: string, amount: string, active: boolean) {
  return (
    <g>
      <rect
        x={x}
        y={y - 21}
        rx="9"
        width="184"
        height="42"
        fill={active ? 'var(--node)' : 'var(--plotBox,#23253e)'}
        stroke={active ? sky : dim}
      />
      <path d={`M${x + 104} ${y - 21}v42`} stroke={active ? sky : dim} />
      {label(x + 52, y + 7, name, active, 19)}
      {label(x + 144, y + 7, amount, active, 19)}
    </g>
  )
}
function Receipts({ s }: Props) {
  const y = (i: number) => 78 + 55 * i
  const output = (i: number) => 104 + 55 * Math.max(0, i - 1)
  return (
    <>
      {label(116, 32, 'Raw rows', s === 0, 20)}
      {label(424, 32, 'Orders', s > 0, 20)}
      {['A', 'A', 'B', 'C'].map((id, i) => (
        <g key={i}>
          {orderRow(24, y(i), 'Order ' + id, ['$12', '$12', '800¢', '?'][i], i < 2 ? s < 2 : i === s)}
          {s > 0 && wire(208, y(i), 332, output(i), i < 2 ? s === 1 : i === s)}
          {s > 0 &&
            i !== 1 &&
            orderRow(
              332,
              output(i),
              'Order ' + id,
              ['$12', '', s >= 2 ? '$8' : '800¢', '?'][i],
              s === 3 ? i < 3 : s === i || i === 0,
            )}
        </g>
      ))}
      {s === 0 && (
        <>
          <path
            d="M220 78h14v55h-14M234 106h147"
            fill="none"
            stroke={violet}
            strokeWidth="2"
            strokeDasharray="5 4"
          />
          {dot(424, 106, 39, true)}
          {label(424, 114, '?', true, 25)}
        </>
      )}
      {s === 3 && label(424, 276, '$20 known', true, 19)}
    </>
  )
}
function OrderJoin({ s }: Props) {
  return (
    <>
      {label(115, 38, 'Orders', s === 0, 20)}
      {label(425, 38, s === 3 ? 'By order' : 'By item', s > 0, 20)}
      {orderRow(23, 130, 'Order A', '$30', !s || s === 3)}
      {s === 3 ? (
        <>
          {wire(207, 130, 333, 130, true)}
          {orderRow(333, 130, '2 items', '$30', true)}
          {label(270, 252, 'One order total of $30', true, 22)}
        </>
      ) : (
        <>
          {[92, 168].map((y, i) => (
            <g key={i}>
              {wire(207, 130, 333, y, s === i + 1)}
              {orderRow(333, y, 'A · item ' + (i + 1), s > i ? '$30' : '—', s === i + 1)}
            </g>
          ))}
          {s === 2 && label(270, 252, 'Adding the rows gives $60', true, 21)}
        </>
      )}
    </>
  )
}
function Funnel({ s }: Props) {
  const goal = s === 3
  const stats = [10000, goal ? 4000 : 3200, goal ? 2400 : 1920]
  const x = (i: number) => 60 + 210 * i
  // At each gate the ribbon's height is proportional to the same starting cohort.
  const y = (i: number, t: number) => 133 + stats[i] * 0.017 * t
  const strand = (i: number, t: number) =>
    'M' +
    x(i) +
    ' ' +
    y(i, t) +
    ' C' +
    (x(i) + 90) +
    ' ' +
    y(i, t) +
    ' ' +
    (x(i + 1) - 90) +
    ' ' +
    y(i + 1, t) +
    ' ' +
    x(i + 1) +
    ' ' +
    y(i + 1, t)
  return (
    <>
      {[0, 1].map((i) => (
        <g key={i}>
          {seq(49).map((j) => {
            const path = strand(i, j / 48 - 0.5)
            return (
              <g key={j}>
                <path
                  d={path}
                  fill="none"
                  stroke={i === 0 ? violet : sky}
                  opacity={0.15 + Math.abs(j - 24) / 75}
                  strokeWidth="1.3"
                />
                {j % 6 === 0 && (
                  <path
                    d={path}
                    pathLength="100"
                    className="sparkLine"
                    style={{ animationDelay: -(Math.sin(j) + 1) + 's' }}
                  />
                )}
              </g>
            )
          })}
          {label(
            x(i) + 105,
            i === 0 ? 53 : 82,
            i === 1 ? '60%' : goal ? '40%' : '32%',
            s === i + 1 || goal,
            19,
          )}
        </g>
      ))}
      {stats.map((v, i) => {
        const active = i === s || (goal && i > 0)
        return (
          <g key={i}>
            <rect
              x={x(i) - 4}
              y={y(i, -0.5)}
              width="8"
              height={v * 0.017}
              rx="4"
              fill={active ? 'var(--plotInk,#fff)' : i === 0 ? violet : sky}
              className={active ? 'litGate' : ''}
            />
            {label(x(i), 247, ['Visits', 'Checkout', 'Purchases'][i], active)}
            {label(x(i), 277, v.toLocaleString('en-US'), active, 23)}
          </g>
        )
      })}
      {goal && (
        <text x="475" y="60" fill={mint} fontSize={20}>
          +480
        </text>
      )}
    </>
  )
}

function Descent({ s }: Props) {
  const weights = [2, -1.2, 0.72, -0.432]
  const x = (w: number) => 270 + 101 * w
  const y = (w: number) => 235 - 46 * w * w
  const path = (i: number) =>
    'M' + x(weights[i]) + ' ' + y(weights[i]) + ' L' + x(weights[i + 1]) + ' ' + y(weights[i + 1])
  return (
    <>
      <path d="M26 235H514 M270 26V235" stroke={dim} strokeDasharray="5 5" />
      <path d="M68 51Q270 419 472 51V235H68Z" fill="var(--fade)" />
      <path d="M68 51Q270 419 472 51" stroke={violet} strokeWidth="3.5" fill="none" />
      {[-2, -1, 0, 1, 2].map((w) => (
        <g key={w}>{label(x(w), 261, w)}</g>
      ))}
      {label(508, 261, 'w', true, 18)}
      {label(270, 24, 'Loss = w²', true, 20)}
      {seq(3).map((i) => (
        <g key={i}>
          <path
            d={path(i)}
            stroke={i < s ? sky : dim}
            strokeDasharray={i < s ? undefined : '4 7'}
            strokeWidth={i < s ? 2 : 1}
          />
          {i === s - 1 && <path d={path(i)} className="sparkLine" pathLength={100} />}
        </g>
      ))}
      {weights.map((w, i) => (
        <g key={w}>
          {dot(x(w), y(w), s === i ? 9 : 5, i <= s)}
          {i === s && label([472, 136, 355, 103][i], [28, 128, 174, 221][i], 'w=' + w, true, 19)}
        </g>
      ))}
    </>
  )
}

function Rent({ s }: Props) {
  const x = (area: number) => 80 + 5.8 * area
  const y = (rent: number) => 240 - 0.105 * rent
  const bias = s >= 2 ? 300 : 0
  const prediction = y(1100 + bias)
  return (
    <>
      {[0, 500, 1000, 1500, 2000].map((v) => (
        <g key={v}>
          <path d={'M80 ' + y(v) + 'H510'} stroke={dim} strokeDasharray="3 5" />
          {label(39, y(v) + 5, '$' + v, false, 16)}
        </g>
      ))}
      <path d="M80 22V240H510" fill="none" stroke="#9492ac" />
      {[0, 10, 20, 30, 40, 50, 60, 70].map((a) => (
        <g key={a}>{label(x(a), 267, a, a === 50, 18)}</g>
      ))}
      {label(512, 267, 'm²', true)}
      {s > 0 && (
        <line x1={80} x2={x(74)} y1={y(bias)} y2={y(22 * 74 + bias)} stroke={violet} strokeWidth="3" />
      )}
      <line
        x1={x(50)}
        y1={240}
        x2={x(50)}
        y2={s === 0 ? y(1500) : prediction}
        stroke={sky}
        strokeDasharray="4 4"
        strokeWidth="2"
      />
      {s > 0 && dot(x(50), prediction, 7, true)}
      {s === 2 && (
        <>
          {dot(80, y(300), 6, true)}
          {label(130, 166, '+$300', true)}
        </>
      )}
      {s === 3 && (
        <>
          <line x1={x(50)} y1={prediction} x2={x(50)} y2={y(1500)} stroke="#ffb776" strokeWidth="4" />
          {label(265, 61, '$100 gap', true, 19)}
        </>
      )}
      <circle cx={x(50)} cy={y(1500)} r="5" fill="#ffb776" />
      <text x={x(50)} y="58" fill="var(--plotWarm,#ffcc9a)" fontSize="17">
        Actual
      </text>
      {s !== 3 &&
        label(
          205,
          50,
          s === 0 ? 'Area = 50 m²' : s === 1 ? '$22 per m²' : 'Add the base rent',
          true,
          18,
        )}
    </>
  )
}

function Classifier({ s, slug }: Props) {
  const relu = slug === 'activations'
  const input = relu ? [-3, -1, 1, 3][s] : 0.49
  const x = (v: number) => 291 + 56 * v
  const y = (v: number) => 231 - (relu ? 54 : 200) * v
  const predict = (v: number) => (relu ? Math.max(0, v) : 1 / (1 + Math.exp(-v)))
  const line = seq(141)
    .map((i) => x(i / 20 - 3.5) + ',' + y(predict(i / 20 - 3.5)))
    .join(' ')
  const threshold = s === 2 ? 0.5 : 0.7
  return (
    <>
      {(relu ? [0, 1, 2, 3] : [0, 0.25, 0.5, 0.75, 1]).map((v) => (
        <g key={v}>
          <path d={'M74 ' + y(v) + 'H505'} stroke={dim} strokeDasharray="4 6" />
          {label(40, y(v) + 6, relu ? v : v * 100 + '%', false)}
        </g>
      ))}
      <path d="M74 231H505M291 23V231" stroke="#8484a4" />
      {[-3, -2, -1, 0, 1, 2, 3].map((v) => (
        <g key={v}>{label(x(v), 258, v, input === v, 17)}</g>
      ))}
      <polyline points={line} fill="none" stroke={violet} strokeWidth="4" />
      <line
        x1={x(input)}
        y1={231}
        x2={x(input)}
        y2={y(predict(input))}
        stroke={sky}
        strokeDasharray="3 4"
        strokeWidth="2"
      />
      {!relu && s >= 2 && (
        <line
          x1="74"
          y1={y(threshold)}
          x2="505"
          y2={y(threshold)}
          stroke="#ffbf87"
          strokeDasharray="7 5"
          strokeWidth="2"
        />
      )}
      {dot(x(input), y(predict(input)), 8, true)}
      {label(174, 52, relu ? 'ReLU' : s < 2 ? 'Sigmoid' : 'Cutoff ' + threshold * 100 + '%', true, 20)}
      {label(
        174,
        76,
        relu ? 'x = ' + input : s === 0 ? 'z = 0.49' : s === 1 ? '62%' : s === 2 ? 'Apple' : 'Orange',
        true,
        19,
      )}
    </>
  )
}

function Attention({ s, slug }: Props) {
  const ice = slug === 'attention-in-context'
  const query = ice ? 'it' : 'felt'
  const width = (i: number) => (s >= (ice ? 3 : 2) ? (i ? 3 : 22) : 7)
  return (
    <>
      {label(68, 37, 'Query', s === 0)}
      {label(264, 37, 'Keys', s === 1 || (ice && s === 2))}
      {label(463, 37, ice ? 'Ice share' : 'Mixture', s === 3)}
      {[0, 1].map((i) => {
        const y = 90 + 136 * i
        const d = 'M68 158 C170 158 165 ' + y + ' 264 ' + y + ' S370 158 463 158'
        const active = s === 0 || (!i && s === 1) || (s >= 2 && (!ice || s === 3 || i === 1))
        return (
          <g key={i}>
            <path
              d={d}
              stroke={i ? sky : violet}
              strokeWidth={width(i)}
              opacity={active ? 0.65 : 0.2}
              fill="none"
            />
            {active && <path d={d} className="sparkLine" pathLength={100} />}
            <rect
              x="209"
              y={y - 24}
              rx="13"
              width="110"
              height="48"
              fill="var(--plotBox,#282545)"
              stroke={i ? sky : violet}
            />
            {label(264, y + 7, ice ? (i ? 'cup' : 'ice') : i ? 'neutral' : 'fire', active, 19)}
            {s > 0 && label(186, y + (i ? 44 : -26), 'score ' + ((ice ? 3 : 2) - 2 * i), active, 16)}
            {s >= (ice ? 3 : 2) && label(361, y + (i ? 44 : -26), i ? '12%' : '88%', true, 18)}
          </g>
        )
      })}
      {dot(68, 158, 42, s === 0)}
      {label(68, 165, query, true, 21)}
      {dot(463, 158, 43, s === 3)}
      {label(463, 165, s === 3 ? (ice ? '88%' : '0.76') : '?', true, 22)}
    </>
  )
}
function Neuron({ s, data: { frames } }: Props) {
  const x = (i: number) => 60 + i * 140
  const operations = ['× 2', '− 0.5', 'sigmoid']
  const names = ['Redness', 'Weighted', 'ReLU', 'Output']
  // The switch is controlled by the signed value after adding the bias.
  const marker = 270 + (Number(frames[1][1]) - 0.5) * 98
  return (
    <>
      {operations.map((name, i) => (
        <g key={name}>
          {wire(x(i) + 38, 94, x(i + 1) - 44, 94, s === i + 1)}
          <path
            d={`M${x(i + 1) - 53} 87l10 7-10 7`}
            fill="none"
            stroke={s >= i ? sky : dim}
            strokeWidth="2.5"
          />
          {label(x(i) + 70, 75, name, s === i + 1, 18)}
        </g>
      ))}
      {frames.map(([, value], i) => (
        <g key={i}>
          {label(x(i), 28, names[i], s === i, 19)}
          {dot(x(i), 94, 38, s === i)}
          {label(x(i), 102, s >= i ? value : '?', s >= i, 24)}
        </g>
      ))}
      <rect x="44" y="210" width="226" height="11" rx="5" fill="#996598" />
      <rect x="270" y="210" width="226" height="11" rx="5" fill={mint} />
      <path d="M270 197V233" stroke="var(--plotInk,white)" strokeWidth="2" />
      {label(270, 257, '0', true, 19)}
      {label(145, 257, 'Off', false, 20)}
      {label(395, 257, 'On', s >= 2, 20)}
      {s < 2 ? (
        label(270, 183, 'After subtracting 0.5', true, 19)
      ) : (
        <g>
          {label(marker, 183, '+1.1', true, 21)}
          <path d={`M${marker} 190v20`} stroke={mint} strokeWidth="2" />
          {dot(marker, 215, 10, true)}
        </g>
      )}
    </>
  )
}

function WeightUpdate({ s }: Props) {
  const trained = s === 3
  const weights = [trained ? 2.6 : 3, trained ? 5.2 : 6, trained ? 0.72 : 2]
  const x = (i: number) => 78 + 192 * i
  return (
    <>
      {[0, 1].map((i) => (
        <g key={i}>
          {wire(x(i), 114, x(i + 1), 114, s === i || trained)}
          {label(x(i) + 96, 86, i ? 'target 4' : '× 2', s === i, 17)}
          <path d={'M' + (x(i) + 140) + ' 109l9 5-9 5'} stroke={sky} strokeWidth="2" fill="none" />
        </g>
      ))}
      {weights.map((v, i) => (
        <g key={i}>
          {label(x(i), 39, ['Weight', 'Prediction', 'Loss'][i], trained || i === s + 1, 19)}
          {dot(x(i), 114, 42, trained || i === s + 1)}
          {label(x(i), 122, v, true, 23)}
        </g>
      ))}
      {s >= 2 && (
        <>
          <path d="M462 168C462 238 78 238 78 168" fill="none" stroke={violet} strokeWidth="3" />
          <path d="M462 168C462 238 78 238 78 168" className="sparkLine" pathLength="100" />
          <path d="M71 177L78 167 85 177" stroke={violet} strokeWidth="3" fill="none" />
        </>
      )}
      {label(
        270,
        261,
        [
          'Predict with x = 2',
          'Miss by 2',
          'Gradient = error × input = 4',
          'Subtract 0.1 × 4 from the weight',
        ][s],
        true,
        19,
      )}
    </>
  )
}

function Bayes({ s }: Props) {
  const columns = [
    ['Defective', '100', '95 flags'],
    ['Working', '9,900', '495 flags'],
  ]
  return (
    <>
      {columns.map(([labelText, count, flags], i) => {
        const y = 63 + i * 106
        const on = s === i + 1 || s === 3
        return (
          <g key={i}>
            {wire(64, 116, 246, y, s === 0)}
            {wire(246, y, 457, y, on)}
            <rect
              x="175"
              y={y - 32}
              width="142"
              height="64"
              rx="13"
              stroke={dim}
              fill="var(--plotBox,#23253e)"
            />
            {label(246, y - 5, labelText, true, 17)}
            {label(246, y + 20, count, true, 20)}
            {label(355, y - 12, i ? '5%' : '95%', on)}
            <rect
              x="393"
              y={y - 26}
              width="128"
              height="52"
              rx="10"
              fill={on ? 'var(--node)' : 'var(--plotBox,#23253e)'}
              stroke={on ? sky : dim}
            />
            {label(457, y + 6, flags, on, 18)}
          </g>
        )
      })}
      {dot(64, 116, 46, s === 0)}
      {label(64, 123, '10,000', true, 20)}
      <rect x="34" y="230" width="472" height="16" rx="5" fill={violet} />
      <rect x="34" y="230" width={(472 * 95) / 590} height="16" rx="5" fill={mint} />
      <text x="34" y="273" textAnchor="start" fill={mint}>
        16.1% true
      </text>
      <text x="506" y="273" textAnchor="end" fill={violet}>
        83.9% false
      </text>
    </>
  )
}

function Transformer({ s }: Props) {
  const prefix = ['We', 'saw', 'a', 'fire', 'and', 'felt']
  return (
    <>
      {prefix.map((word, i) => {
        const x = 54 + i * 86
        return (
          <g key={word}>
            {[169, 371].map((h) => (
              <g key={h}>{wire(x, 44, h, 106, s === 1)}</g>
            ))}
            <rect
              x={x - 36}
              y="9"
              width="72"
              height="38"
              rx="9"
              fill="var(--plotBox,#262344)"
              stroke={s === 0 ? sky : dim}
            />
            {label(x, 34, word, s === 0, 19)}
          </g>
        )
      })}
      {[169, 371].map((h, i) => (
        <g key={i}>
          {wire(h, 109, 270, 179, s === 2)}
          <rect
            x={h - 69}
            y="91"
            width="138"
            height="40"
            rx="10"
            fill={s === 1 ? 'var(--node)' : 'var(--plotBox,#23253e)'}
            stroke={i ? sky : violet}
          />
          {label(h, 118, 'Head ' + (i + 1), s === 1, 19)}
        </g>
      ))}
      <path
        d="M484 49V162Q484 179 465 179H386"
        fill="none"
        stroke={s === 2 ? sky : dim}
        strokeWidth="2"
        strokeDasharray="6 4"
      />
      {label(451, 151, 'Skip', s === 2, 17)}
      {[92, 270, 448].map((x, i) => (
        <g key={i}>
          {wire(270, 180, x, 255, s === 3)}
          <rect
            x={x - 80}
            y="236"
            height="43"
            width="160"
            rx="10"
            fill={s === 3 && !i ? 'var(--node)' : 'var(--plotBox,#23253e)'}
            stroke={i ? dim : sky}
          />
          {label(x, 263, ['warm · 59.9%', 'cold · 22.1%', 'tired · 18.1%'][i], s === 3 && !i, 17)}
        </g>
      ))}
      <rect
        x="154"
        y="160"
        width="232"
        height="40"
        rx="12"
        fill={s === 2 ? 'var(--node)' : 'var(--plotBox,#23253e)'}
        stroke={s === 2 ? sky : dim}
      />
      {label(270, 187, '0.75 + 0.817 ≈ 1.567', s === 2, 20)}
    </>
  )
}

function ChannelGate({ s }: Props) {
  const gate = 1 / (1 + Math.exp(-1))
  return (
    <>
      {[18, 400].map((start, j) => (
        <g key={j}>
          {label(start + 60, 57, j ? 'Scaled' : 'Channel', s === (j ? 3 : 0), 19)}
          {[0, 0, 2, 6].map((v, i) => {
            const x = start + 62 * (i % 2),
              y = 83 + 62 * Math.floor(i / 2)
            const value = v * (j ? gate : 1)
            return (
              <g key={i}>
                <rect
                  x={x}
                  y={y}
                  width="58"
                  height="58"
                  rx="7"
                  fill={'rgba(104, 81, 228,' + (0.18 + value * 0.12) + ')'}
                  stroke={s === (j ? 3 : 0) ? sky : dim}
                />
                {label(x + 29, y + 36, +value.toFixed(2), true, 19)}
              </g>
            )
          })}
        </g>
      ))}
      {[61, 226].map((y, i) => (
        <g key={i}>
          {wire(141, 144, 216, y, s === 1)}
          {wire(216, y, 321, 144, s === 2)}
          {dot(216, y, 32, s === 1)}
          {label(216, y + 6, i ? 6 : 2, true, 21)}
          {label(216, i ? 284 : 19, i ? 'Max' : 'Mean', s === 1, 17)}
          {label(307, i ? 230 : 70, i ? '0.8' : '0.2', s === 2, 17)}
        </g>
      ))}
      {wire(321, 144, 397, 144, s === 3)}
      {dot(321, 144, 40, s === 2)}
      {label(321, 151, '0.73', true, 20)}
      {label(383, 132, '×', s === 3, 22)}
    </>
  )
}

function ShoppingGroups({ s }: Props) {
  const x = (v: number) => 55 + v * 43
  const centers = [s >= 2 ? 3 : 2, s === 3 ? 9 : 8]
  return (
    <>
      {label(270, 26, 'Shopper spending', s === 0, 20)}
      {[2, 4, 9].map((value, i) => {
        const group = i === 2 ? 1 : 0
        const color = group ? mint : violet
        return (
          <g key={value}>
            {s > 0 && (
              <path d={`M${x(value)} 76L${x(centers[group])} 209`} stroke={color} strokeWidth="3" />
            )}
            {dot(x(value), 76, 26, s === 0 && i === 1)}
            {label(x(value), 83, value, true, 21)}
          </g>
        )
      })}
      {s === 0 &&
        centers.map((value, i) => (
          <path
            key={value}
            d={`M${x(4)} 102 V121 H${x(value)} V184`}
            stroke={i ? mint : violet}
            strokeWidth="2"
            strokeDasharray="5 4"
            fill="none"
          />
        ))}
      <path d="M55 147H485" stroke={dim} strokeWidth="1.5" />
      {seq(11).map((i) => (
        <path key={i} d={`M${x(i)} 141v12`} stroke={dim} strokeWidth="2" />
      ))}
      {centers.map((value, i) => (
        <g key={i}>
          <rect
            x={x(value) - 26}
            y="183"
            width="52"
            height="52"
            rx="12"
            fill="var(--plotBox,#23253e)"
            stroke={i ? mint : violet}
            strokeWidth="2.5"
          />
          {label(x(value), 216, value, true, 21)}
          {label(x(value), 269, i ? 'Center B' : 'Center A', s === i + 2, 19)}
        </g>
      ))}
    </>
  )
}

function Masks({ s }: Props) {
  // Five rows give 50 reference pixels and 40 predictions with 30 in common.
  const regions = [
    { start: 0, count: 4, color: violet, title: 'Missed', total: 20 },
    { start: 4, count: 6, color: mint, title: 'Shared', total: 30 },
    { start: 10, count: 2, color: '#ffba8f', title: 'Extra', total: 10 },
  ]
  const x = (i: number) => 42 + i * 38
  return (
    <>
      {label(144, 29, 'Target · 50', s === 0, 20)}
      {s > 0 && label(395, 29, 'Prediction · 40', s === 1, 20)}
      {regions.map(({ start, count, color, title, total }, i) => (
        <g key={title}>
          {seq(count * 5).map((k) => (
            <rect
              key={k}
              width="33"
              height="32"
              rx="5"
              x={x(start + (k % count))}
              y={53 + Math.floor(k / count) * 37}
              fill={s === 0 ? (i === 2 ? dim : violet) : color}
              opacity={
                s === 0 && i === 2 ? 0.13 : (s === 1 && i === 0) || (s === 2 && i !== 1) ? 0.55 : 0.9
              }
            />
          ))}
          {s >= 2 &&
            label(
              x(start + count / 2) - 2,
              269,
              title + ' ' + (i === 1 || s === 3 ? total : '?'),
              i === 1 || s === 3,
              18,
            )}
        </g>
      ))}
      <path d="M40 47H422" stroke={violet} strokeWidth="3" />
      {s > 0 && <path d="M192 240H496" stroke="#ffba8f" strokeWidth="3" />}
    </>
  )
}

function SensorAxis({ s }: Props) {
  // Equal pixel scales preserve the length and angle of the projection.
  const x = (n: number) => 48 + 41 * n,
    y = (n: number) => 255 - 41 * n
  return (
    <>
      {seq(6).map((i) => (
        <g key={i}>
          <path
            d={'M' + x(i) + ' 36 V255 M48 ' + y(i) + ' H275'}
            stroke="var(--plotGrid,#39395d)"
            strokeDasharray="3 5"
          />
          {label(x(i), 278, i)}
          {label(27, y(i) + 5, i)}
        </g>
      ))}
      <path d="M48 36V255H275" stroke="#8385ac" fill="none" />
      <path
        d="M89 255L275 69"
        stroke={violet}
        strokeWidth={s === 2 ? 5 : 2}
        opacity={s >= 2 ? 1 : 0.45}
      />
      {s >= 1 && (
        <>
          <path d="M171 173H253V91" stroke={mint} strokeDasharray="4 4" strokeWidth="2" fill="none" />
          {label(214, 196, '+2', true, 19)}
          {label(275, 138, '+2', true, 19)}
        </>
      )}
      {dot(171, 173, 7, s === 1)}
      {dot(253, 91, 8, s !== 1)}
      {label(171, 151, '(3, 2)', s === 1, 18)}
      {label(253, 64, '(5, 4)', s === 0 || s === 3, 18)}
      <rect x="318" y="62" width="201" height="165" rx="16" fill="var(--plotBox,#201f39)" stroke={dim} />
      {label(419, 105, ['Today', 'Change', 'Along the line', 'Rebuilt'][s], true, 20)}
      {label(419, 157, ['5, 4', '+2, +2', '2.83', '5, 4'][s], true, 33)}
      {label(419, 197, ['Usual pair (3, 2)', 'Same step?', 'One distance', 'From (3, 2)'][s], false, 19)}
    </>
  )
}
function WeightedScore({ s, predicting }: Props) {
  const test = predicting
  return (
    <>
      {label(89, 42, 'Feature', s === 0, 19)}
      {label(267, 42, 'Weight', s === 1 || s === 2, 19)}
      {label(451, 42, 'Points', s === 3, 19)}
      {['Quality', 'Cost'].map((name, i) => {
        const y = 97 + i * 83,
          active = s === i + 1 || s === 3
        return (
          <g key={name}>
            <rect
              x="22"
              y={y - 28}
              width="139"
              height="56"
              rx="12"
              fill={active ? 'var(--node)' : 'var(--plotBox,#22253e)'}
              stroke={active ? sky : dim}
            />
            {label(91, y + 7, name + (test ? ' +1' : i ? ' 4' : ' 3'), active, 19)}
            {wire(162, y, 228, y, active)}
            {dot(267, y, 36, active)}
            {label(267, y + 7, i ? '× −1' : '× 2', true, 22)}
            {wire(304, y, 378, y, active)}
            <rect
              x="378"
              y={y - 23}
              width="146"
              height="46"
              rx="9"
              fill={i ? 'var(--plotOther,#543146)' : 'var(--plotGood,#174249)'}
            />
            {label(
              451,
              y + 7,
              test ? (i ? '−1 per unit' : '+2') : s <= i ? '?' : i ? '−4' : '+6',
              true,
              20,
            )}
          </g>
        )
      })}
      {label(
        270,
        262,
        test
          ? 'Try adding 1 or 3 cost units'
          : s === 3
            ? 'Score = 6 − 4 = 2'
            : 'Add the two contributions',
        true,
        21,
      )}
    </>
  )
}
function TwoTails({ s }: Props) {
  const x = (z: number) => 270 + 63 * z,
    y = (z: number) => 210 - 146 * Math.exp((-z * z) / 2)
  const line = (lo: number, hi: number) =>
    seq(101)
      .map((i) => {
        const z = lo + ((hi - lo) * i) / 100
        return x(z) + ',' + y(z)
      })
      .join(' ')
  return (
    <>
      {label(270, 29, 'If the route made no difference', true, 20)}
      <polygon points={'40,210 ' + line(-3.65, 3.65) + ' 500,210'} fill="var(--fade)" />
      <polyline points={line(-3.65, 3.65)} stroke={violet} strokeWidth="3" fill="none" />
      <path d="M35 210H505M270 210V64" stroke="#8e92ba" strokeDasharray="4 5" />
      {[-1, 1].map((d) => (
        <g key={d} opacity={d < 0 && s < 2 ? 0.35 : 1}>
          {s === 3 && (
            <polygon
              points={x(d * 2.5) + ',210 ' + line(d * 2.5, d * 3.65) + ' ' + x(d * 3.65) + ',210'}
              fill={mint}
            />
          )}
          <path d={'M' + x(d * 2.5) + ' 210V112'} stroke={sky} strokeDasharray="5 4" strokeWidth="2" />
          {dot(x(d * 2.5), y(2.5), 6, d > 0 || s === 3)}
          {label(x(d * 2.5), 95, d < 0 ? 'Delay' : 'Saving', s === 3 || d > 0, 19)}
          {label(x(d * 2.5), 242, d < 0 ? '−2 min' : '+2 min', true, 20)}
        </g>
      ))}
      {label(270, 242, '0')}
      {label(
        270,
        278,
        [
          'Time saved',
          'Standard error = 0.8 min',
          '2.5 standard errors from zero',
          'Both tails together ≈ 1.24%',
        ][s],
        true,
        19,
      )}
    </>
  )
}

const specialized: Record<string, (props: Props) => ReactNode> = {
  pca: SensorAxis,
  vectors: WeightedScore,
  hypotheses: TwoTails,
  'neural-networks': Neuron,
  clustering: ShoppingGroups,
  'segmentation-training': Masks,
  transformers: Transformer,
  'channel-attention': ChannelGate,
  framing: Funnel,
  python: Receipts,
  sql: OrderJoin,
  bayes: Bayes,
  backpropagation: WeightUpdate,
  'gradient-descent': Descent,
  'linear-regression': Rent,
  'logistic-regression': Classifier,
  activations: Classifier,
  attention: Attention,
  'attention-in-context': Attention,
  variational: Distribution,
  diffusion: Denoising,
  lstm: Gates,
  autoencoders: Bottleneck,
  'word-vectors': Chances,
  contrastive: Chances,
  'policy-gradient': Chances,
}
export function ExampleFigure(props: Props) {
  const uid = useId()
  const { kind, frames } = props.data
  const Body =
    specialized[props.slug] ??
    (kind === 'bars' || kind === 'trend'
      ? Plot
      : kind === 'board'
        ? Board
        : kind === 'grid'
          ? Patch
          : kind === 'tree'
            ? Tree
            : kind === 'scatter'
              ? Bivariate
              : kind === 'wave'
                ? Signal
                : kind === 'nodes'
                  ? Graph
                  : LinkDiagram)
  return (
    <svg
      className="inkDiagram lessonDiagram"
      style={
        {
          '--node': 'url(#' + uid + 'node)',
          '--fade': 'url(#' + uid + 'fade)',
          '--bar': 'url(#' + uid + 'bar)',
        } as CSSProperties
      }
      viewBox="0 0 540 292"
      role="img"
      aria-label={
        props.predicting && props.slug === 'vectors'
          ? 'Each quality unit adds two points and each cost unit subtracts one.'
          : props.slug === 'segmentation-training'
            ? [
                '50 target pixels',
                '50 target and 40 predicted pixels',
                '30 shared pixels of 50 target and 40 predicted',
                '30 shared pixels, 20 missed and 10 extra. Dice 66.7%',
              ][props.s]
            : [
                  'neural-networks',
                  'python',
                  'sql',
                  'clustering',
                  'pca',
                  'vectors',
                  'hypotheses',
                ].includes(props.slug)
              ? frames
                  .slice(0, props.s + 1)
                  .map(([, , equation]) => equation)
                  .join(', ')
              : frames
                  .slice(0, concealFuture(props) ? props.s + 1 : frames.length)
                  .map(([t, v]) => t + ' ' + v)
                  .join(', ')
      }
    >
      <defs>
        <radialGradient id={uid + 'node'} cx=".3" cy=".1" r=".95">
          <stop stopColor="var(--plotNode,#506ecc)" />
          <stop offset="1" stopColor="var(--plotNodeEdge,#362061)" />
        </radialGradient>
        <linearGradient id={uid + 'fade'} x2="0" y2="1">
          <stop stopColor={violet} stopOpacity=".56" />
          <stop offset="1" stopColor="var(--plotAccent,#6b54ce)" stopOpacity=".13" />
        </linearGradient>
        <linearGradient id={uid + 'bar'} x2="0" y2="1">
          <stop stopColor={sky} />
          <stop offset="1" stopColor="var(--plotAccent,#7d5cf8)" />
        </linearGradient>
      </defs>
      <Body {...props} />
    </svg>
  )
}
