import { useState, type CSSProperties } from 'react'
import { ArrowDown, ArrowRight, Shuffle } from 'lucide-react'
import { DigitImage, useDigits } from './DigitAssets'
import './digitDataFigures.css'

function Slider({
  label,
  value,
  onChange,
  max,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  max: number
}) {
  return (
    <label className="nfRange">
      <span>{label}</span>
      <input
        aria-label={label}
        type="range"
        min={0}
        max={max}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        style={{ '--pos': (value / max) * 100 + '%' } as CSSProperties}
      />
      <b>{value}</b>
    </label>
  )
}

// A fixed practice digit keeps the first pixel lesson independent of the dataset.
const seven = Uint8Array.from({ length: 784 }, (_, i) => {
  const row = Math.floor(i / 28),
    col = i % 28
  if (row >= 4 && row <= 6 && col >= 5 && col <= 22) return row === 6 && col < 18 ? 128 : 255
  if (row < 7 || row > 24) return 0
  const d = Math.abs(col - (20 - (row - 7) * 0.55))
  return Math.round(255 * Math.max(0, Math.min(1, 2.2 - d)))
})
function Pixels() {
  const [row, setRow] = useState(4),
    [column, setColumn] = useState(9)
  const raw = seven[row * 28 + column]
  const shade = 'rgb(' + raw + ' ' + raw + ' ' + raw + ')'
  return (
    <>
      <div className="ddPixels">
        <button
          className="ddGrid"
          aria-label="Digit seven. Pick a pixel with the arrow keys or the row and column controls."
          onClick={(e) => {
            if (!e.detail) {
              setRow(row === 4 ? 6 : 4)
              setColumn(9)
              return
            }
            const rect = e.currentTarget.getBoundingClientRect()
            setRow(Math.max(0, Math.min(27, Math.floor((28 * (e.clientY - rect.top)) / rect.height))))
            setColumn(Math.max(0, Math.min(27, Math.floor((28 * (e.clientX - rect.left)) / rect.width))))
          }}
          onKeyDown={(e) => {
            if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return
            e.preventDefault()
            const clamp = (n: number) => Math.min(27, Math.max(0, n))
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown')
              setRow(clamp(row + (e.key === 'ArrowUp' ? -1 : 1)))
            else setColumn(clamp(column + (e.key === 'ArrowLeft' ? -1 : 1)))
          }}
        >
          <DigitImage pixels={seven} size={224} label="A white seven on a 28 by 28 grid" />
          <span style={{ top: (100 * row) / 28 + '%', left: (100 * column) / 28 + '%' }} />
        </button>
        <div className="ddReadout">
          <Slider label="Row" value={row} onChange={setRow} max={27} />
          <Slider label="Column" value={column} onChange={setColumn} max={27} />
          <div>
            <i style={{ background: shade }} />
            <code>
              image[{row}, {column}] → {raw}
            </code>
          </div>
        </div>
      </div>
      <figcaption aria-live="polite">
        Row {row}, column {column} is <b>{raw === 0 ? 'black' : raw === 255 ? 'white' : 'gray'}</b>.{' '}
        {row === 4 && column === 9
          ? 'Move down two rows to row 6. Does the brightness stay at 255?'
          : 'Swap the coordinates. Row ' +
            column +
            ', column ' +
            row +
            ' gives ' +
            seven[column * 28 + row] +
            '.'}
      </figcaption>
    </>
  )
}
const tiny = [0, 64, 255, 0, 32, 128]
function Flatten() {
  const [index, select] = useState(3)
  const row = Math.floor(index / 3),
    column = index % 3
  return (
    <>
      <div className="ddFlatten">
        <div>
          {tiny.map((value, i) => (
            <button
              key={i}
              aria-label={'Row ' + Math.floor(i / 3) + ', column ' + (i % 3) + ', value ' + value}
              aria-pressed={index === i}
              onClick={() => select(i)}
            >
              {value}
            </button>
          ))}
        </div>
        <ArrowDown size={18} aria-hidden />
        <div>
          {tiny.map((value, i) => (
            <span key={i}>
              <b data-active={i === index}>{value}</b>
              <small>{i}</small>
            </span>
          ))}
        </div>
      </div>
      <figcaption aria-live="polite">
        Row {row}, column {column} goes to position{' '}
        <b>
          {row} × 3 + {column} = {index}
        </b>
        . The small numbers count positions from zero. Select each 0 in the grid. Same brightness,
        different positions.
      </figcaption>
    </>
  )
}
function Examples() {
  const digits = useDigits()
  const [index, select] = useState(0)
  const [show, setShow] = useState(false)
  function choose(n: number) {
    select(n)
    setShow(false)
  }
  return (
    <>
      <div className="ddCard">
        <div className="ddPair">
          <code>images[{index}]</code>
          {digits ? (
            <DigitImage pixels={digits.pixels.subarray(index * 784, (index + 1) * 784)} size={112} />
          ) : (
            <span>Loading…</span>
          )}
        </div>
        <ArrowRight size={17} aria-hidden />
        <div className="ddPair">
          <code>labels[{index}]</code>
          <button aria-pressed={show} onClick={() => setShow(!show)}>
            {show && digits ? <strong>{digits.labels[index]}</strong> : 'Reveal label'}
          </button>
        </div>
      </div>
      <div className="nfChoice" role="group" aria-label="Picture position">
        {[0, 1, 2, 3, 4].map((n) => (
          <button
            key={n}
            aria-label={'Picture at position ' + n}
            aria-pressed={index === n}
            onClick={() => choose(n)}
          >
            {n}
          </button>
        ))}
      </div>
      <figcaption aria-live="polite">
        {show && digits ? (
          <>
            The writer meant <b>{digits.labels[index]}</b>. Both arrays use position {index}. Select
            another position and make a fresh guess.
          </>
        ) : (
          'The buttons choose a picture by its position. Guess the digit in the picture, then reveal the label.'
        )}
      </figcaption>
    </>
  )
}
const orders = [
  [0, 1, 2, 3, 4],
  [2, 0, 1, 4, 3],
  [3, 4, 2, 0, 1],
  [4, 2, 0, 1, 3],
]
function Split() {
  const digits = useDigits()
  const [order, next] = useState(0)
  function sample(i: number) {
    return (
      <span key={i}>
        <small>#{i}</small>
        {digits ? (
          <DigitImage pixels={digits.pixels.subarray(i * 784, (i + 1) * 784)} size={64} />
        ) : (
          <span>…</span>
        )}
        <b>{digits?.labels[i] ?? '?'}</b>
      </span>
    )
  }
  return (
    <>
      <div className="ddSplit">
        <div>
          <small>Train · 5 of 5,000 shown</small>
          <div>{orders[order].map(sample)}</div>
        </div>
        <div>
          <small>Held out</small>
          <div>{sample(5000)}</div>
        </div>
      </div>
      <div className="ddShuffle">
        <button onClick={() => next((order + 1) % orders.length)}>
          <Shuffle size={15} aria-hidden />
          Shuffle training pairs
        </button>
        <code>order → [{orders[order].join(', ')}]</code>
      </div>
      <figcaption aria-live="polite">
        Above each picture is its original position. Below it is the answer.{' '}
        {digits && (
          <>
            Picture <b>#{orders[order][0]}</b> comes first with label{' '}
            <b>{digits.labels[orders[order][0]]}</b>.{' '}
          </>
        )}
        Shuffle the five pairs and watch #5000 stay outside training.
      </figcaption>
    </>
  )
}
function Scale() {
  const [raw, set] = useState(128)
  const unit = raw / 255
  const percent = unit * 100 + '%'
  const decimal = Number(unit.toFixed(3))
  return (
    <>
      <div className="ddScale">
        <div aria-hidden style={{ background: 'rgb(' + raw + ' ' + raw + ' ' + raw + ')' }} />
        <div>
          {[
            ['Raw', raw, 255],
            ['Scaled', decimal, 1],
          ].map(([label, number, max]) => (
            <div key={label}>
              <span>{label}</span>
              <b>{number}</b>
              <div>
                <i style={{ width: percent }} />
              </div>
              <span>{max}</span>
            </div>
          ))}
        </div>
      </div>
      <Slider label="Brightness" max={255} value={raw} onChange={set} />
      <figcaption aria-live="polite">
        <b>
          {raw} ÷ 255 {decimal === unit ? '=' : '≈'} {decimal}
        </b>
        . The right edge means full white on both bars. Try 64. It’s about a quarter of the way to white.
      </figcaption>
    </>
  )
}
const figures = [
  ['Pick a pixel on the digit', Pixels],
  ['Pick a pixel to find its new position', Flatten],
  ['Can you read this handwriting?', Examples],
  ['Watch the labels travel with the pictures', Split],
  ['One shade, two scales', Scale],
] as const
export function DigitDataFigure({ index }: { index: number }) {
  const [title, Draw] = figures[index]
  return (
    <figure className="npFigure ddFigure" aria-label={title}>
      <h3>{title}</h3>
      <Draw />
    </figure>
  )
}
