import { seq } from './math'

function Block({ x, w, h, brick = false }: { x: number; w: number; h: number; brick?: boolean }) {
  const cols = Math.floor(w / 15)
  return (
    <g transform={'translate(' + x + ' ' + (144 - h) + ')'}>
      <path fill={brick ? '#ee8956' : '#faf4e8'} d={`M0 0L${w} -5v${h + 5}H0Z`} />
      <path fill={brick ? '#c96b45' : '#c8c3b8'} d={`M${w} -5l21 7v${h - 2}h-21Z`} />
      <path fill="#fff6e4" d={`M0 0l${w} -5 21 7 -${w} 5Z`} transform="translate(0 -5)" />
      <path d={`M-2 -5l${w + 2} -5 23 7v5l-23 -7 -${w + 2} 5Z`} fill={brick ? '#f69a6a' : '#fffaf2'} />
      {seq(Math.floor((h - 8) / 20)).map((i) => (
        <g key={i} transform={'translate(0 ' + (i * 20 + 7) + ')'}>
          {seq(cols).map((j) => (
            <g key={j} transform={'translate(' + (6 + (j * (w - 6)) / cols) + ' ' + -j * 1.2 + ')'}>
              <path d="M0 0h7v11H0z" fill={(j + i) % 4 === 0 ? '#fff1ce' : '#535453'} />
              <path d="M3 1v9M-1 12h9" stroke={brick ? '#f8bb93' : '#a7aaa5'} />
            </g>
          ))}
          <path d={`M${w + 5} 0l4 1v10l-4 -1zm8 2l4 1v10l-4 -1z`} fill="#585654" />
          {i % 2 === 0 && !brick && (
            <path
              d={`M2 7l${w - 5} -4v9l-${w - 5} 4ZM2 13l${w - 5} -4`}
              fill="#e6e0d2"
              fillOpacity=".6"
            />
          )}
        </g>
      ))}
      <path d={`M0 ${h - 15}h${w}m-14 15v-12h8v12`} fill="#504f48" />
    </g>
  )
}
function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M0 -11C-16 -9 -18 -23 -12 -28C-16 -40 -5 -54 2 -49C12 -51 12 -33 15 -27Q22 -12 0 -11Z"
        fill="#909979"
      />
      <path d="M0 0v-40m0 22 -8 -10m8 6 8 -10m-8 3 -5 -6" />
    </g>
  )
}
export function Illustration({ id }: { id: number }) {
  return (
    <svg
      aria-hidden="true"
      className="art"
      viewBox="0 0 360 150"
      fill="none"
      stroke="#45463f"
      strokeWidth="1.25"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <circle cx="209" cy="79" r="65" fill="#ffdfc4" stroke="none" />
      <path
        d="M18 145H348M43 137H7m310 2h36M68 51h51m-49 0q4-8 13-7 11-17 22 1 5-2 9 6M250 37h83m-76 0q2-9 16-8 14-18 28 1 12-1 20 7"
        stroke="#a29e91"
        fill="#fffaf2"
      />
      <path d="M77 20q5 0 8 5 4-6 9-6m17 9q4 0 6 4 3-5 7-5m160 30q4 0 6 4 3-5 7-5" />
      {id === 2 ? (
        <g>
          <path d="M110 67h137v77H110z" fill="#fff3de" />
          <path d="M122 89h70v44h-70zM204 89h28v55h-28z" fill="#8c9a8a" />
          <path d="M157 90v42M123 122h68M210 96h16v22h-16z" fill="#fff4de" />
          <path d="M120 63V34h117v30" fill="#46443d" />
          <text
            x="178"
            y="54"
            textAnchor="middle"
            fill="#fff4de"
            stroke="none"
            fontSize="16"
            letterSpacing="5"
          >
            CAFÉ
          </text>
          {seq(10).map((i) => (
            <path
              key={i}
              d={`M${110 + i * 13.7} 61h13.7l${2 * i - 8} 18q-8 11-15.7 0Z`}
              fill={i % 2 ? '#fff4de' : '#ed7b47'}
            />
          ))}
          <path d="M68 111h113m-56 0 -15 33m15-33 13 33M67 144v-19h24v19m-24-19 -4-21m94 40v-19h24v19m0-19 4-21" />
          <path d="M96 100h16q1 14-8 11-8 1-8-11m16 2q10 0 0 6" fill="#f58750" />
          <Tree x={276} y={144} s={1.45} />
        </g>
      ) : id === 5 ? (
        <g>
          {seq(49).map((i) => (
            <rect
              key={i}
              x={68 + (i % 7) * 15}
              y={34 + Math.floor(i / 7) * 15}
              width={14}
              height={14}
              fill={
                ['0001000', '0011100', '0111110', '1111111', '0110110', '0110110', '0110110'][
                  Math.floor(i / 7)
                ][i % 7] === '1'
                  ? '#50534a'
                  : '#fff5de'
              }
            />
          ))}
          <rect x="112" y="48" width="46" height="46" stroke="#ed652b" strokeWidth="4" />
          <path d="M159 49 233 81M159 94 233 96" strokeDasharray="4 4" />
          {seq(25).map((i) => (
            <rect
              key={i}
              x={219 + (i % 5) * 15}
              y={51 + Math.floor(i / 5) * 15}
              width={14}
              height={14}
              fill={[1, 5, 6, 10, 15, 18, 20, 23].includes(i) ? '#f19b64' : '#fffaed'}
            />
          ))}
        </g>
      ) : id >= 6 ? (
        <g>
          <path
            d="M88 83Q165 -45 244 83M140 83Q182 4 244 83M192 83Q220 34 244 83M244 83Q290 15 296 83"
            stroke="#b9572e"
            strokeWidth="2"
          />
          {['We', 'saw', 'a', 'fire', id === 7 ? '…' : 'and'].map((w, i) => (
            <g key={w}>
              <rect
                x={65 + 52 * i}
                y={80}
                rx="7"
                width="46"
                height="33"
                fill={i === 3 ? '#f49058' : '#fffaef'}
              />
              <text
                fill="#333830"
                stroke="none"
                fontSize="15"
                fontWeight="600"
                textAnchor="middle"
                x={88 + i * 52}
                y="102"
              >
                {w}
              </text>
            </g>
          ))}
          <path d="M88 114q76 52 156 0m-104 0q53 42 104 0M192 114q23 24 52 0" />
        </g>
      ) : id === 0 ? (
        <g>
          <path
            d="M35 128v-27h15V79h14v13h17v40m183 0V81h16V70h20v28h14v32"
            fill="#efe9dd"
            stroke="#bdb8aa"
          />
          <Block x={77} w={49} h={74} brick />
          <path d="M167 31V12h25v18M178 12V2m-6 6h11" fill="#ded9ce" />
          <Block x={135} w={67} h={111} />
          <Block x={214} w={54} h={79} brick />
          <path d="M211 113h61l7 11h-75Z" fill="#fff3d6" />
          {seq(5).map((i) => (
            <path key={i} fill="#db572c" d={`M${212 + i * 12} 113h6l${i * 2 - 4} 11h-7Z`} />
          ))}
          <Tree x={54} y={144} s={1.12} />
          <Tree x={79} y={144} s={0.7} />
          <Tree x={206} y={144} s={0.75} />
          <Tree x={296} y={144} s={1.25} />
          <Tree x={318} y={144} s={0.62} />
          <path d="M111 144v-12q0-5 6-5h10l7-11h26l11 11h8q6 0 6 7v8h-74Z" fill="#f6ad66" />
          <path fill="#fff5db" d="M132 127l5-8h9v8Zm18 0v-8h9l8 8Z" />
          <circle fill="#474843" cx="126" cy="140" r="6" />
          <circle fill="#474843" cx="170" cy="140" r="6" />
        </g>
      ) : id === 1 ? (
        <g>
          <circle cx="230" cy="101" r="43" fill="#ffa33e" />
          <path
            d="M148 69C77 38 100 151 142 143Q150 139 163 143C200 147 225 42 160 69Z"
            fill="#f57245"
          />
          <path
            d="M153 77q-5-41 21-44m-20 25q-24-2-35-27 36-1 35 27M229 58q20-31 48-13-31 22-48 13"
            fill="#859573"
          />
          <path d="M128 80q-15 4-11 26M212 80q8-12 22-10" stroke="#fff2d3" strokeWidth="4" />
        </g>
      ) : (
        <g>
          {[3, 4, 3, 2].map((n, i, ns) => (
            <g key={i}>
              {seq(n).map((j) => {
                const x = 74 + i * 72,
                  y = 85 + (j - (n - 1) / 2) * 31
                return (
                  <g key={j}>
                    {seq(ns[i + 1] || 0).map((k) => (
                      <path
                        key={k}
                        d={`M${x} ${y}L${x + 72} ${85 + (k - (ns[i + 1] - 1) / 2) * 31}`}
                        stroke="#938777"
                      />
                    ))}
                    <rect
                      x={x - 10}
                      y={y - 10}
                      width="20"
                      height="20"
                      rx={id < 5 ? 10 : 3}
                      fill={['#f38a54', '#fff8e8', '#a9b59b', '#f38a54'][i]}
                    />
                  </g>
                )
              })}
            </g>
          ))}
        </g>
      )}
    </svg>
  )
}
