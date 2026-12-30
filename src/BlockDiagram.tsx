import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { remember } from './memory'
export const all = [0, 1, 2, 3, 4]

export function BlockDiagram({ mask }: { mask: number }) {
  return (
    <svg
      className="blockPrint"
      viewBox="0 0 600 325"
      role="img"
      aria-label={
        'Residual network. Bypassed blocks ' +
        (all
          .filter((i) => mask & (1 << i))
          .map((i) => i + 1)
          .join(', ') || 'none')
      }
    >
      <defs>
        <linearGradient id="pane" x1="0" x2=".98" y1="0" y2=".8">
          <stop stopColor="#878981" />
          <stop offset="1" stopColor="#262722" />
        </linearGradient>
        <linearGradient id="rail">
          <stop stopColor="var(--accent)" stopOpacity=".02" />
          <stop offset=".17" stopColor="var(--accent)" />
          <stop offset=".8" stopColor="var(--deep)" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </linearGradient>
        <pattern id="dots" width="12" height="12" patternUnits="userSpaceOnUse">
          <circle cx="6" cy="6" r="1.65" fill="#fffff9" />
        </pattern>
        <pattern id="marks" width="6" height="6" patternUnits="userSpaceOnUse">
          <path d="M0 0H6M0 0V6" stroke="var(--deep)" strokeWidth=".5" />
        </pattern>
        <filter id="blur" x="-50%" y="-150%" width="200%" height="400%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <g transform="translate(0 10)">
        <ellipse
          cx="307"
          cy="264"
          rx="216"
          ry="13"
          fill="var(--accent)"
          opacity=".15"
          filter="url(#blur)"
        />
        {Array.from({ length: 29 }, (_, j) => (
          <path
            key={j}
            d={
              'M0 ' +
              (102 + j * 3.55) +
              ' C145 ' +
              (102 + j * 3.55) +
              ' 130 ' +
              (172 - j * 1.2) +
              ' 305 ' +
              (172 - j * 1.2) +
              ' S470 ' +
              (102 + j * 3.55) +
              ' 600 ' +
              (102 + j * 3.55)
            }
            stroke="url(#rail)"
            strokeWidth=".9"
            fill="none"
            opacity=".54"
          />
        ))}
        {all.map((i) => {
          const cut = !!(mask & (1 << i))
          return (
            <g key={i} transform={'translate(' + (100 + i * 100) + ' 150)'}>
              <g transform="matrix(.83 .43 0 1 0 0)">
                {!cut && (
                  <>
                    <rect x="-42" y="-73" width="98" height="158" rx="6" fill="#191a18" opacity=".7" />
                    <rect
                      x="-46"
                      y="-76"
                      width="98"
                      height="158"
                      rx="6"
                      fill="#92948b"
                      stroke="#ddded7"
                    />
                  </>
                )}
                <rect
                  x="-50"
                  y="-79"
                  width="98"
                  height="158"
                  rx="6"
                  fill={cut ? 'var(--bg)' : 'url(#pane)'}
                  stroke={cut ? 'var(--signal)' : '#e4e5df'}
                  strokeWidth="1.6"
                  strokeDasharray={cut ? '5 5' : undefined}
                  opacity={cut ? 0.8 : 1}
                />
                <rect
                  x="-48"
                  y="-78"
                  width="96"
                  height="156"
                  rx="5"
                  fill={cut ? 'url(#marks)' : 'url(#dots)'}
                  opacity={cut ? 0.32 : 0.65}
                />
                {!cut &&
                  Array.from({ length: 10 }, (_, j) => (
                    <path
                      key={j}
                      d={'M-47 ' + (j * 12 - 55) + ' Q0 ' + (j * 9 - 82) + ' 46 ' + (j * 6 - 30)}
                      fill="none"
                      stroke="white"
                      strokeOpacity=".3"
                    />
                  ))}
                {cut && (
                  <path
                    d="M-11 -11L11 11M-11 11L11 -11"
                    stroke="var(--deep)"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                )}
              </g>
              <path
                d="M-50 0V-114Q-50 -128 -34 -128H34Q50 -128 50 -114V0"
                fill="none"
                stroke="var(--deep)"
                opacity={cut ? 1 : 0.19}
                strokeWidth={cut ? 3 : 1.5}
              />
              <circle r="4" cx="-50" fill="var(--deep)" />
              <circle r="4" cx="50" fill="var(--deep)" />
              {cut && (
                <path
                  className="skipPulse"
                  d="M-50 0V-114Q-50 -128 -34 -128H34Q50 -128 50 -114V0"
                  fill="none"
                  stroke="#ecede6"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="30 320"
                />
              )}
              <text
                x="0"
                y="142"
                textAnchor="middle"
                fill={cut ? 'var(--deep)' : 'var(--muted)'}
                fontSize="15"
                fontWeight={cut ? 700 : 500}
              >
                {cut ? 'Bypass' : '0' + (i + 1)}
              </text>
            </g>
          )
        })}
      </g>
    </svg>
  )
}

export function Cover() {
  const [index, select] = useState(2)
  return (
    <section className="experimentCover">
      <div>
        <a className="axLabel" href="#cases">
          <i /> Architecture lab <span>/</span> 01
        </a>
        <h2>
          What happens if you <em>remove a block?</em>
        </h2>
        <p>
          Train two networks on the same task. Freeze the weights, bypass a block in each, and see what
          the shortcut saves.
        </p>
        <a href="#case-resnet" onClick={() => remember('preview-block', index)} className="axButton">
          Run the experiment <ArrowRight />
        </a>
      </div>
      <div className="coverFigure">
        <BlockDiagram mask={1 << index} />
        <div className="axSelect">
          <span>Bypass block</span>
          {all.map((i) => (
            <button key={i} aria-pressed={i === index} onClick={() => select(i)}>
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
