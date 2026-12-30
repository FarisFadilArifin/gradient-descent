import { type Analysis, scoreText } from './engine'

export function SearchTree({
  main,
  branch,
  choose,
}: {
  main: Analysis
  branch: number
  choose: (i: number) => void
}) {
  const options = main.candidates
  const capture = options.findIndex((m) => m.line[0] === 'Qxd5')
  const examples = [...new Set([0, branch, capture, options.findIndex((m) => m.bound), 1, 2])]
    .filter((i) => i >= 0 && i < options.length)
    .slice(0, 3)
  const paths = examples.map((i) => options[i])
  const current = options[branch]
  return (
    <div className="paper notebook treeChart">
      <h3>Why this move?</h3>
      <p>
        Each branch shows a candidate followed by the opponent’s best reply found so far. Scores use the
        root player’s perspective. Select a branch to preview it on the board.
      </p>
      <svg
        className="branchGraph"
        viewBox="0 0 600 240"
        aria-label="Sample branches from the actual search"
      >
        <rect x="215" y="8" width="170" height="40" rx="10" fill="var(--soft)" stroke="var(--accent)" />
        <text x="300" y="33" fill="var(--deep)">
          {main.rootSide === 1 ? 'White' : 'Black'} · {scoreText(main.score)}
        </text>
        {paths.map((path, i) => {
          const x = 300 + (i - (paths.length - 1) / 2) * 196,
            color = examples[i] === branch ? 'var(--accent)' : path.bound ? '#e59b63' : 'var(--blue)'
          return (
            <g
              key={i}
              transform={'translate(' + x + ',0)'}
              onClick={() => choose(examples[i])}
              role="button"
              aria-label={'Inspect branch ' + path.line[0]}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  choose(examples[i])
                }
              }}
            >
              <path
                d={'M' + (300 - x) + ' 48 C' + (300 - x) + ' 69 0 58 0 85M0 134V164'}
                fill="none"
                stroke={color}
                strokeWidth="2"
                strokeDasharray={path.bound ? '5 4' : ''}
              />
              <rect x="-84" y="85" width="168" height="49" rx="8" fill="var(--side)" stroke={color} />
              <text y="105" fill="var(--ink)">
                {path.line[0]}
              </text>
              <text y="124" fill={color}>
                {path.bound ? '≤ ' : ''}
                {scoreText(path.score)}
              </text>
              <rect x="-84" y="164" width="168" height="47" rx="8" fill="var(--side)" stroke={color} />
              <text y="185" fill="var(--ink)">
                {path.line.slice(1).join(' → ') || 'Leaf'}
              </text>
              <text y="201" fontSize="12" fill="var(--muted)">
                {path.possible
                  ? path.replies + ' of ' + path.possible + ' replies'
                  : 'No further search'}
              </text>
              <text y="233" fontSize="12" fill={color}>
                {path.bound ? 'Upper bound' : i === 0 ? 'Best line' : 'Exact score'}
              </text>
            </g>
          )
        })}
      </svg>
      {current && (
        <p>
          <b>{current.line.join(' → ')}</b>{' '}
          {current.bound
            ? 'This branch cannot improve the root decision. Its score is bounded above by '
            : 'At the selected depth this branch scores '}
          {scoreText(current.score)}.{' '}
          {current.possible && current.replies && current.possible > current.replies
            ? 'The engine skipped ' +
              (current.possible - current.replies) +
              ' immediate replies after finding a refutation.'
            : ''}
        </p>
      )}
    </div>
  )
}

export function ModelFlow({
  stage,
  onSelect,
  mode,
}: {
  stage: number
  onSelect: (i: number) => void
  mode: number
}) {
  const nodes = [
    ['Input', '1 × 32 × 32', 9, 26, 0],
    ['Encoder', '4 × 32 × 32', 162, 26, 1],
    ['Decoder', '8 × 32 × 32', 450, 26, 5],
    ['Mask', '1 × 32 × 32', 604, 26, 7],
    ['Bridge', '8 × 16 × 16', 162, 166, 2],
    ['Channel', '8 × 1 × 1', 306, 166, 3],
    ['Spatial', '1 × 16 × 16', 450, 166, 4],
  ] as const
  return (
    <section className="paper notebook modelFlow">
      <h3>Inside the segmentation network</h3>
      <p>
        Shapes show channels × height × width for one scene. Select a block to inspect the corresponding
        step above.
      </p>
      <div className="flowScroller">
        <svg viewBox="0 0 740 249" className="branchGraph">
          <g
            stroke="var(--muted)"
            strokeWidth="1.7"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M133 55h29l-6-5m6 5-6 5M286 55h164l-6-5m6 5-6 5M574 55h30l-6-5m6 5-6 5M224 85v81l-5-7m5 7 5-7M286 196h20l-6-5m6 5-6 5M430 196h20l-6-5m6 5-6 5M512 166V85l-5 7m5-7 5 7" />
          </g>
          <g fill="var(--muted)" fontSize="12">
            <text x="368" y="44">
              Skip · 4 channels
            </text>
            <text x="157" y="128">
              Max pool
            </text>
            <text x="589" y="128">
              Upsample × 2
            </text>
            <text x="368" y="141">
              {mode ? 'Gates set to one' : 'CBAM'}
            </text>
            <text x="663" y="103">
              1 × 1 + sigmoid
            </text>
          </g>
          {nodes.map(([name, shape, x, y, s]) => (
            <g
              transform={'translate(' + x + ',' + y + ')'}
              key={name}
              onClick={() => onSelect(s)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onSelect(s)
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={'Inspect ' + name}
            >
              <rect
                width="124"
                height="59"
                rx="10"
                fill={stage === s ? 'var(--soft)' : 'var(--side)'}
                stroke={
                  stage === s ? 'var(--accent)' : s === 3 || s === 4 ? 'var(--blue)' : 'var(--border)'
                }
              />
              <text x="62" y="24" fill="var(--ink)">
                {name}
              </text>
              <text x="62" y="44" fontSize="12" fill="var(--muted)">
                {shape}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <p>
        At the decoder, eight upsampled channels concatenate with four skip channels. A padded 3 × 3
        convolution reduces those twelve channels to eight. The final head maps each eight-number vector
        to one logit.
      </p>
    </section>
  )
}
