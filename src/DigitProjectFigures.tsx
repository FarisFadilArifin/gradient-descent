import { useState } from 'react'
import { DigitImage, useDigits, type Digits } from './DigitAssets'
import './digitProjectFigures.css'

// Same tiny example as the lesson 31 exercise, shuffled by default_rng(42).
const orders = [
  [3, 4, 2, 7, 6, 1, 5, 0],
  [0, 2, 7, 1, 4, 5, 3, 6],
  [5, 7, 2, 4, 1, 6, 3, 0],
]

// Lesson 30, carrying the updated weights into each successive batch.
// Each pair measures the same pictures before and after one step at rate 0.1.
const batchLosses = [
  [2.844, 0.907],
  [3.393, 2.029],
  [2.796, 1.614],
]

// Samples from digitExample run once with the bundled data and default settings.
// Positions refer to the held-out set. The bars display rounded probabilities.
const samples = [
  { id: 0, label: 7, p: [0.0001, 0.0, 0.0001, 0.0033, 0.0, 0.0, 0.0, 0.9939, 0.0003, 0.0022] },
  { id: 1, label: 2, p: [0.0394, 0.0002, 0.7003, 0.0079, 0.0, 0.017, 0.2289, 0.0, 0.0062, 0.0] },
  { id: 8, label: 5, p: [0.0309, 0.0, 0.0557, 0.0001, 0.0161, 0.0055, 0.8836, 0.0001, 0.0079, 0.0003] },
]
const mistakes = [
  {
    id: 87,
    reverseId: 340,
    actual: 3,
    guess: 5,
    counts: [
      [85, 11],
      [3, 72],
    ],
  },
  {
    id: 33,
    reverseId: 341,
    actual: 4,
    guess: 6,
    counts: [
      [95, 3],
      [1, 80],
    ],
  },
  {
    id: 92,
    reverseId: 115,
    actual: 9,
    guess: 4,
    counts: [
      [83, 1],
      [7, 95],
    ],
  },
]

function Picture({ digits, row, size }: { digits: Digits | null; row: number; size: number }) {
  return digits ? (
    <DigitImage
      size={size}
      label={'Handwritten ' + digits.labels[row]}
      pixels={digits.pixels.subarray(784 * row, 784 * (row + 1))}
    />
  ) : (
    <span style={{ width: size, height: size }} aria-label="Loading digit" />
  )
}

function Selector({
  title,
  options,
  index,
  select,
}: {
  title: string
  options: string[]
  index: number
  select: (n: number) => void
}) {
  return (
    <div className="nfChoice" role="group" aria-label={title}>
      {options.map((label, i) => (
        <button key={label} onClick={() => select(i)} aria-pressed={i === index}>
          {label}
        </button>
      ))}
    </div>
  )
}

function Batches() {
  const digits = useDigits()
  const [batch, set] = useState(0)
  const selected = [0, 1, 2, 3, 4, 5, 6, 7].slice(batch * 3, batch * 3 + 3)
  const labels = digits ? selected.map((i) => digits.labels[i]) : []
  const [before, after] = batchLosses[batch]
  return (
    <>
      <Selector
        title="Choose an update"
        options={['Batch 1', 'Batch 2', 'Batch 3']}
        index={batch}
        select={set}
      />
      <div className="dpTiles">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} data-active={selected.includes(i)}>
            <span>Row {i}</span>
            <Picture digits={digits} row={i} size={44} />
            <b>{digits ? 'Label ' + digits.labels[i] : '…'}</b>
          </div>
        ))}
      </div>
      <figcaption aria-live="polite">
        Rows <b>[{selected.join(', ')}]</b>
        {digits && (
          <>
            {' '}
            have labels <b>[{labels.join(', ')}]</b>
          </>
        )}
        . For these {selected.length} pictures, one update took the loss from <b>{before}</b> to{' '}
        <b>{after}</b> in our run.{' '}
        {batch === 2
          ? 'Keep this smaller batch so no image is skipped.'
          : 'The next batch starts with the updated weights.'}
      </figcaption>
    </>
  )
}

function Epochs() {
  const [epoch, set] = useState(0)
  const digits = useDigits()
  const order = orders[epoch]
  return (
    <>
      <Selector
        title="Choose a shuffle"
        options={['Epoch 1', 'Epoch 2', 'Epoch 3']}
        index={epoch}
        select={set}
      />
      <div className="dpBatches">
        {[0, 3, 6].map((start, i) => (
          <div key={start}>
            <span>Update {epoch * 3 + i + 1}</span>
            <div>
              {order.slice(start, start + 3).map((id) => (
                <div key={id} data-tracked={id === 0}>
                  <Picture digits={digits} row={id} size={44} />
                  <b>{id}</b>
                </div>
              ))}
            </div>
            <code>
              order[{start}:{start + 3}]
            </code>
          </div>
        ))}
      </div>
      <figcaption aria-live="polite">
        Numbers below pictures are row numbers. The highlighted <b>row 0</b> still shows a 5. It moved to
        position <b>{order.indexOf(0)}</b>, so batch <b>{Math.floor(order.indexOf(0) / 3) + 1}</b>{' '}
        includes it. Switch epochs to follow it.
      </figcaption>
    </>
  )
}

function Predictions() {
  const digits = useDigits()
  const [index, select] = useState(1)
  const { id, p, label } = samples[index]
  const guess = p.indexOf(Math.max(...p))
  return (
    <>
      <Selector
        title="Held-out picture"
        options={samples.map((s) => 'Image ' + s.id)}
        index={index}
        select={select}
      />
      <div className="dpPredict">
        <Picture digits={digits} row={5000 + id} size={84} />
        <div className="dpBars">
          {p.map((value, i) => (
            <div key={i} data-best={guess === i}>
              <div role="img" aria-label={'Digit ' + i + ', ' + (100 * value).toFixed(2) + '%'}>
                <i style={{ height: 100 * value + '%' }} />
              </div>
              <b>{i}</b>
            </div>
          ))}
        </div>
      </div>
      <figcaption aria-live="polite">
        The tallest bar has value <b>{p[guess]}</b> ({(100 * p[guess]).toFixed(2)}%). Its column,{' '}
        <b>{guess}</b>, is the prediction. The label is <b>{label}</b>.{' '}
        {label === guess ? 'The prediction matches.' : 'The model made a confident mistake.'}
      </figcaption>
    </>
  )
}

function Accuracy() {
  const [index, select] = useState(1)
  const total = [5, 10, 1000][index]
  const correct = [5, 9, 890][index]
  const pct = (100 * correct) / total
  const labels = [7, 2, 1, 0, 4, 1, 4, 9, 5, 9].slice(0, total)
  const guesses = [7, 2, 1, 0, 4, 1, 4, 9, 6, 9].slice(0, total)
  return (
    <>
      <Selector
        title="Number of held-out pictures"
        options={['First 5', 'First 10', 'All 1,000']}
        index={index}
        select={select}
      />
      {total <= 10 && (
        <table className="dpMatches" aria-label="Saved guesses compared with the true digits">
          <tbody>
            <tr>
              <th scope="row">Label</th>
              {labels.map((label, i) => (
                <td key={i}>{label}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">Guess</th>
              {guesses.map((guess, i) => (
                <td key={i} data-miss={guess !== labels[i]}>
                  {guess}
                </td>
              ))}
            </tr>
            <tr>
              <th scope="row">Match?</th>
              {guesses.map((guess, i) => (
                <td key={i} data-miss={guess !== labels[i]}>
                  {Number(guess === labels[i])}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      )}
      <div className="dpRate">
        <div>
          <span>{correct} correct</span>
          <span>{total - correct} missed</span>
        </div>
        <div aria-hidden>
          <i style={{ width: pct + '%' }} />
        </div>
        <b>
          {correct} ÷ {total.toLocaleString('en-US')} = {correct / total} = {pct}%
        </b>
      </div>
      <figcaption aria-live="polite">
        {index === 0
          ? 'Five correct guesses look perfect. See what happens when you include more handwriting.'
          : index === 1
            ? 'The model read the 5 as a 6. That zero in the match row takes the average from 1 to 0.9.'
            : 'The saved model got 890 of the 1,000 unseen digits right. Your own training run may differ.'}{' '}
        Only the number of pictures we check has changed.
      </figcaption>
    </>
  )
}

function Errors() {
  const digits = useDigits()
  const [index, select] = useState(0)
  const [row, setRow] = useState(0)
  const sample = mistakes[index]
  const pair = [sample.actual, sample.guess]
  const actual = pair[row]
  const guess = pair[1 - row]
  const id = row === 0 ? sample.id : sample.reverseId
  const count = sample.counts[row][1 - row]
  return (
    <>
      <Selector
        title="Select a pair of digits"
        options={mistakes.map((m) => m.actual + ' and ' + m.guess)}
        index={index}
        select={(i) => {
          select(i)
          setRow(0)
        }}
      />
      <div className="dpErrors">
        <div>
          <Picture digits={digits} row={5000 + id} size={84} />
          <span>Image {id}</span>
        </div>
        <table className="dpMatrix" aria-label="Selected true digits and predictions">
          <thead>
            <tr>
              <td />
              {pair.map((d) => (
                <th scope="col" key={d}>
                  Guess {d}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sample.counts.map((cells, i) => (
              <tr key={i}>
                <th scope="row">True {pair[i]}</th>
                {cells.map((value, j) => (
                  <td key={j}>
                    {i === j ? (
                      value
                    ) : (
                      <button
                        aria-label={`${value} examples of ${pair[i]} read as ${pair[j]}`}
                        aria-pressed={i === row}
                        onClick={() => setRow(i)}
                      >
                        {value}
                      </button>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption aria-live="polite">
        The saved model read a{' '}
        <b>
          {actual} as {guess}
        </b>{' '}
        on <b>{count}</b> {count === 1 ? 'picture' : 'pictures'}. Select{' '}
        <b>{sample.counts[1 - row][row]}</b> to see the reverse mistake. Only two of the ten digits are
        shown here.
      </figcaption>
    </>
  )
}

const figures = [
  ['Keep each picture with its label', Batches],
  ['Follow row 0 through three shuffles', Epochs],
  ['Which column wins?', Predictions],
  ['How many examples did you check?', Accuracy],
  ['Inspect a misread digit', Errors],
] as const

export function DigitProjectFigure({ index }: { index: number }) {
  const [title, View] = figures[index]
  return (
    <figure className="npFigure dpFigure" aria-label={title}>
      <h3>{title}</h3>
      <View />
    </figure>
  )
}
