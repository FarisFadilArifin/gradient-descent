import { useEffect, useRef, useId, type ReactNode } from 'react'

const series = (n: number, draw: (i: number) => ReactNode) =>
  Array.from({ length: n }, (_, i) => draw(i))
export function Terrain({ dark }: { dark: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const node = canvas.current!,
      ctx = node.getContext('2d')!
    const w = 820,
      h = 386,
      dpi = Math.min(2, window.devicePixelRatio || 1)
    node.width = w * dpi
    node.height = h * dpi
    ctx.scale(dpi, dpi)
    const base = dark ? '10,14,21' : '246,248,251'
    const colors = dark
      ? [
          [66, 246, 191],
          [45, 233, 221],
          [60, 175, 255],
          [103, 114, 255],
          [184, 110, 255],
        ]
      : [
          [0, 145, 110],
          [8, 159, 160],
          [37, 119, 220],
          [93, 82, 231],
          [150, 64, 208],
        ]
    const shade = (x: number, t: number) => {
      const q = Math.min(3.99, Math.max(0, (x / 810) * 4.3 - t * 2 + 1))
      const a = Math.floor(q)
      return colors[a].map((v, j) => Math.round(v + (colors[a + 1][j] - v) * (q - a))).join(',')
    }
    function point(u: number, t: number) {
      const x = u - 142 * t
      const hill = (x0: number, z: number, r: number, d: number) =>
        Math.exp(-(((u - x0) / r) ** 2 + ((t - z) / d) ** 2))
      const y =
        145 +
        t * 194 -
        146 * hill(550, 0.28, 110, 0.203) -
        95 * hill(348, 0.49, 106, 0.24) -
        69 * hill(771, 0.39, 96, 0.2) -
        58 * hill(562, 0.75, 140, 0.2) -
        32 * hill(248, 0.84, 120, 0.2) +
        Math.sin(0.021 * u + t * 9) * 10 +
        Math.cos(u * 0.032 - t * 7) * 6 +
        Math.sin(u * 0.052 + t * 14) * 2.6 +
        14 * Math.sin(t * 12 - u * 0.007)
      return [x, y] as const
    }
    for (let i = 0; i < 440; i++) {
      const x = 410 + 380 * Math.sin(i * 321.72) * Math.cos(i * 23),
        y = 182 + Math.cos(i * 4.8) * 160
      ctx.fillStyle = 'rgba(' + shade(x, 0.25) + ',' + (i % 7 === 0 ? 0.7 : 0.25) + ')'
      ctx.fillRect(x, y, i % 5 === 0 ? 2 : 1, 1.3)
    }
    const lines = 78
    for (let j = 0; j <= lines; j++) {
      const t = j / lines,
        grad = ctx.createLinearGradient(0, 0, 820, 0)
      for (let s = 0; s <= 12; s++) grad.addColorStop(s / 12, 'rgb(' + shade(s * 68, t) + ')')
      ctx.beginPath()
      for (let u = 0; u < 1000; u += 2) ctx.lineTo(...point(u, t))
      ctx.strokeStyle = grad
      ctx.lineWidth = j % 6 === 0 ? 1 : 0.72
      ctx.globalAlpha = 0.8 - t * 0.16
      ctx.stroke()
      ctx.lineTo(850, h)
      ctx.lineTo(-150, h)
      ctx.closePath()
      ctx.globalAlpha = 0.39
      ctx.fillStyle = 'rgb(' + base + ')'
      ctx.fill()
      for (let i = 0; i < 182; i++) {
        const u = i * 5.55,
          [x, y] = point(u, t)
        ctx.globalAlpha = 0.38
        ctx.lineWidth = 0.6
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(...point(u, t + 1 / lines))
        ctx.stroke()
        ctx.globalAlpha = i % 4 === 0 ? 0.98 : 0.62
        ctx.fillStyle = grad
        const radius = j % 3 === 0 && i % 3 === 0 ? 1.28 : 0.77
        ctx.fillRect(x - radius / 2, y - radius / 2, radius, radius)
      }
    }
    ctx.globalAlpha = 1
    for (const [u, t, l] of [
      [341, 0.48, 48],
      [550, 0.28, 27],
      [584, 0.75, 45],
      [754, 0.42, 64],
      [230, 0.82, 37],
    ]) {
      const [x, y] = point(u, t),
        rgb = shade(x, t)
      ctx.setLineDash([2, 3])
      ctx.lineWidth = 1
      ctx.strokeStyle = 'rgba(' + rgb + ',.85)'
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x, y - l)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.shadowColor = 'rgb(' + rgb + ')'
      ctx.shadowBlur = 10
      for (const r of [8, 3.2]) {
        ctx.beginPath()
        ctx.arc(x, y - l, r, 0, Math.PI * 2)
        ctx.fillStyle = r === 8 ? 'rgba(' + rgb + ',.2)' : dark ? 'white' : 'rgb(' + rgb + ')'
        ctx.fill()
      }
      ctx.shadowBlur = 0
      ctx.beginPath()
      ctx.ellipse(x, y, 8, 3, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
  }, [dark])
  return (
    <div className="terrain" aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  )
}

export function Artwork({ index }: { index: number }) {
  const uid = useId(),
    fill = 'url(#' + uid + ')',
    dots = 'url(#' + uid + 'p)'
  const curve = (f: (i: number) => number[], n = 60) =>
    Array.from({ length: n + 1 }, (_, i) => f(i))
      .map((a) => a.join(','))
      .join(' ')
  const node = (x: number, y: number, r: number, k: number | string) => (
    <circle key={k} cx={x} cy={y} r={r} fill="currentColor" />
  )
  const bell = (i: number) => [40 + i * 4, 134 - 111 * Math.exp(-(((i - 30) / 11.4) ** 2))]
  const axis = (x: number, y: number) => [160 + (x - y) * 53, 79 + (x + y) * 20 - 32 * (x * x - y * y)]
  const net = [
    [69, 3],
    [128, 5],
    [191, 4],
    [250, 2],
  ]
  const ny = (c: number, j: number) => 78 + 29 * (j - (c - 1) * 0.5)
  return (
    <svg className="artwork" viewBox="0 0 320 158" aria-hidden="true">
      <defs>
        <linearGradient id={uid} x1="0" x2=".2" y1="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".42" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".035" />
        </linearGradient>
        <pattern id={uid + 'p'} patternUnits="userSpaceOnUse" width="14" height="14">
          <circle cx="7" cy="7" r=".78" fill="currentColor" opacity=".32" />
        </pattern>
      </defs>
      <rect width="320" height="158" fill={dots} opacity=".56" />
      <g stroke="currentColor" fill="none" strokeLinejoin="round" strokeLinecap="round">
        {index === 0 && (
          <>
            {series(3, (i) => (
              <g key={i} transform={'translate(160 ' + (103 - i * 26) + ')'} opacity={0.52 + i * 0.24}>
                <path d="M-87 0 0 -37 87 0 0 37Z" fill="var(--paper)" />
                <path
                  d="M-87 0 0 -37 87 0 0 37Z M-87 0v6l87 37 87-37V0 M0 37v6"
                  fill={fill}
                  strokeWidth="1.2"
                />
                {series(5, (j) => (
                  <g key={j} opacity=".57">
                    <path d={'M' + (-87 + 14.5 * (j + 1)) + ' ' + (-(j + 1) * 37) / 6 + 'l87 37'} />
                    <path d={'M' + (87 - 14.5 * (j + 1)) + ' ' + (-(j + 1) * 37) / 6 + 'l-87 37'} />
                  </g>
                ))}
                {i === 2 && (
                  <path
                    d="M-58 0l14.5 -6.17 14.5 6.17 -14.5 6.17zM0 -12.33l14.5 -6.17 14.5 6.17 -14.5 6.17zM14.5 6.17l14.5 -6.17 14.5 6.17 -14.5 6.17z"
                    fill="currentColor"
                    opacity=".85"
                  />
                )}
              </g>
            ))}
            <path
              strokeDasharray="3 4"
              d="M73 47H41v46M247 109h32V61M247 47h30M73 109H43"
              opacity=".7"
            />
            {node(41, 93, 2, 1)}
            {node(279, 61, 2, 2)}
          </>
        )}
        {index === 1 && (
          <>
            <path opacity=".56" strokeDasharray="3 4" d="M160 5v147M43 123l231-88M43 35l231 88" />
            {series(25, (i) => (
              <g key={i} opacity=".88" strokeWidth=".85">
                <polyline points={curve((j) => axis(i / 12 - 1, j / 30 - 1))} />
                <polyline points={curve((j) => axis(j / 30 - 1, i / 12 - 1))} />
              </g>
            ))}
            <path
              d="M160 79L202 37l-8 2m8-2-2 8M160 79l-53 37 3-8m-3 8 9-1"
              stroke="var(--ink)"
              strokeWidth="1.7"
            />
            {node(160, 79, 3, 1)}
          </>
        )}
        {index === 2 && (
          <>
            <path d="M29 134H291M160 12V140M96 140V49M224 140V49" strokeDasharray="3 5" opacity=".65" />
            <polyline points={curve(bell)} fill={fill} strokeWidth="2" />
            {series(47, (i) => (
              <line
                key={i}
                x1={68 + 4 * i}
                x2={68 + 4 * i}
                y1="134"
                y2={bell(i + 7)[1]}
                opacity={i < 10 || i > 36 ? 0.25 : 0.72}
              />
            ))}
            <path d="M36 134H284" />
            {node(160, 23, 3.5, 1)}
          </>
        )}
        {index === 3 && (
          <>
            <path d="M44 16V136H286" opacity=".47" />
            <path d="M55 128 278 26" strokeWidth="2" />
            {series(43, (i) =>
              node(59 + i * 5, 119 - i * 2.08 + Math.sin(i * 77) * 14 + Math.cos(i * 54) * 12, 2.4, i),
            )}
          </>
        )}
        {index === 4 && (
          <>
            {series(5, (i) => (
              <circle key={i} cx="155" cy="80" r={13 * i + 11} fill={fill} opacity=".75" />
            ))}
            <path strokeDasharray="3 5" d="M65 80H251M155 5v147" />
            {series(15, (i) =>
              node(159 + Math.cos(i * 8) * 2.5 * i, 74 + Math.sin(i * 8) * i * 2, 2.6, i),
            )}
            <path d="M155 80L237 21l-16 2m16-2-6 14" strokeWidth="2" stroke="var(--ink)" />
          </>
        )}
        {index === 5 && (
          <>
            {net
              .slice(1)
              .map(([x, c], l) =>
                series(c, (i) =>
                  series(net[l][1], (j) => (
                    <line
                      key={l + '-' + i + '-' + j}
                      x1={net[l][0]}
                      x2={x}
                      y1={ny(net[l][1], j)}
                      y2={ny(c, i)}
                      opacity={i === j ? 0.86 : 0.38}
                    />
                  )),
                ),
              )}
            {net.map(([x, c], l) =>
              series(c, (i) => (
                <g key={i + '-' + l}>
                  <circle cx={x} cy={ny(c, i)} r="7" fill="var(--paper)" />
                  {node(x, ny(c, i), 3, i)}
                </g>
              )),
            )}
          </>
        )}
        {index === 6 && (
          <>
            {series(6, (i) => (
              <g key={i}>
                <rect x={40 + i * 41} y="101" width="32" height="26" rx="6" fill={fill} />
                {node(56 + i * 41, 114, 2, i)}
                <path
                  d={'M' + (56 + i * 41) + ' 98 Q ' + (56 + i * 20.5) + ' ' + (60 - i * 25) + ' 56 98'}
                  strokeWidth="1.5"
                />
              </g>
            ))}
          </>
        )}
        {index === 8 && (
          <>
            <g transform="translate(60 88) matrix(1 .44 -1 .44 100 -35)">
              {series(9, (i) => (
                <path key={i} d={'M' + i * 13 + ' 0v104 M0 ' + i * 13 + 'h104'} opacity=".45" />
              ))}
              {series(64, (i) =>
                (i + Math.floor(i / 8)) % 2 ? (
                  <rect
                    key={i}
                    x={(i % 8) * 13}
                    y={Math.floor(i / 8) * 13}
                    width="13"
                    height="13"
                    fill="currentColor"
                    opacity=".22"
                  />
                ) : null,
              )}
            </g>
            <g transform="translate(118 12) scale(2.12)" strokeWidth="1.2">
              <path
                fill="var(--paper)"
                d="M7 42V36Q10 27 20 22L23 16 11 22Q4 22 7 16L17 7 15 2 24 6Q40 9 36 42Z"
              />
              <path
                fill={fill}
                d="M7 42V36Q10 27 20 22L23 16 11 22Q4 22 7 16L17 7 15 2 24 6Q40 9 36 42Z M27 11Q36 20 32 36 M9 37H35"
              />
              <circle cx="16" cy="13" r="1.2" fill="currentColor" />
            </g>
            <path strokeDasharray="3 5" d="M85 79V33H117M226 104V50H202" />
            {node(85, 33, 3, 1)}
            {node(226, 50, 3, 2)}
          </>
        )}
        {index === 9 && (
          <>
            {series(3, (i) => (
              <g key={i} transform={'translate(' + (30 + i * 77) + ' ' + (47 - i * 11) + ') skewY(12)'}>
                <rect width="104" height="94" rx="5" fill="var(--paper)" />
                {series(100, (j) => {
                  const x = j % 10,
                    y = Math.floor(j / 10),
                    v = Math.hypot(x - 5, y - 4)
                  return (
                    <rect
                      stroke="none"
                      key={j}
                      x={4 + x * 9.7}
                      y={4 + y * 8.7}
                      width="9"
                      height="8"
                      fill="currentColor"
                      opacity={
                        i === 0
                          ? 0.2 + 0.14 * Math.sin(j * 431) + (v < 3 ? 0.5 : 0)
                          : i === 1
                            ? Math.exp((-v * v) / 15)
                            : v < 3
                              ? 0.9
                              : 0.06
                      }
                    />
                  )
                })}
              </g>
            ))}
          </>
        )}
        {index === 10 && (
          <>
            {series(5, (i) => (
              <g key={i}>
                {series(4, (j) => (
                  <path
                    key={j}
                    d={
                      'M76 ' +
                      (24 + i * 27) +
                      ' C156 ' +
                      (24 + i * 27) +
                      ' 153 ' +
                      (30 + j * 32) +
                      ' 236 ' +
                      (30 + j * 32)
                    }
                    opacity={(j + i) % 3 === 0 ? 1 : 0.2}
                  />
                ))}
                <circle cx="70" cy={24 + i * 27} r="8" fill={fill} />
              </g>
            ))}
            {series(4, (i) => (
              <g key={i}>
                <rect x="230" y={18 + i * 32} width="32" height="24" rx="5" fill={fill} />
                <path d={'M243 ' + (25 + i * 32) + 'l8 5-8 5Z'} fill="currentColor" />
              </g>
            ))}
          </>
        )}
        {index === 11 && (
          <>
            <ellipse
              cx="152"
              cy="83"
              rx="105"
              ry="36"
              transform="rotate(-21 152 83)"
              fill={fill}
              strokeDasharray="4 4"
            />
            {series(54, (i) =>
              node(70 + i * 3, 112 - i * 1.14 + 19 * Math.cos(i * 65) + 6 * Math.sin(i * 42), 2.6, i),
            )}
            <circle cx="220" cy="116" r="5" fill="#ff9966" stroke="none" />
            <circle cx="220" cy="116" r="13" stroke="#ff9966" />
            <path d="M229 107 261 75h23" stroke="#ff9966" />
          </>
        )}
        {index === 7 && (
          <>
            {series(4, (i) => (
              <g key={i} transform={'translate(' + (70 + i * 60) + ',80)'}>
                <path
                  d="M-22 -17L0 -27 22 -17V18L0 28 -22 18Z M-22 -17L0 -7 22 -17M0 -7v35"
                  fill={fill}
                />
                {i < 3 && <path d="M22 0H38" />}
                {node(0, -17, 2, i)}
              </g>
            ))}
            <path d="M250 46V23H70V46M250 116v20H70V116" strokeDasharray="3 5" />
          </>
        )}
      </g>
    </svg>
  )
}
