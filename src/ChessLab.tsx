import { SizedText } from './SizedText'
import { useLabState } from './Lab'
import { SearchTree } from './Flows'
import { useContext, useEffect, useMemo, useState, useLayoutEffect, useRef } from 'react'
import { Chess, type Square, type PieceSymbol } from 'chess.js'
import { Cpu, Undo2 } from 'lucide-react'
import { Course, Lab, Stats, Slider, Choice, Toggle, Formula, usePlay, num } from './Lab'
import { lessons } from './course'
import { positions, restore, breakdown, scoreText, squareAt, type Analysis } from './engine'
import { Reader } from './Reader'

export function Piece({ name, white }: { name: PieceSymbol; white: boolean }) {
  const fill = white ? '#f8f5e9' : '#182539',
    edge = white ? '#182539' : '#0c1322'
  const detail = white ? '#192738' : '#c1d6e1'
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="piece">
      <g stroke={edge} fill={fill} strokeWidth="2.1" strokeLinejoin="round" strokeLinecap="round">
        {name === 'p' ? (
          <path d="M13 38 Q13 32 20 29 L20 25 Q12 21 17 15 A7.3 7.3 0 1 1 31 15 Q36 21 28 25 L28 29 Q35 32 35 38Z" />
        ) : name === 'r' ? (
          <path d="M11 38 16 32V20L11 16V7H17V12H21V7H27V12H31V7H37V16L32 20V32L37 38Z" />
        ) : name === 'n' ? (
          <>
            <path d="M10 38 Q9 30 21 24L24 18 13 23Q6 23 9 17L18 8 17 4 25 7Q39 10 37 38Z" />
            <circle cx="17" cy="14" r="1.7" fill={detail} stroke="none" />
            <path d="M27 12 Q36 18 33 33" stroke={detail} fill="none" strokeWidth="1.5" />
          </>
        ) : name === 'b' ? (
          <>
            <path d="M11 38Q12 33 20 30L18 25Q8 18 24 7Q40 18 30 25L28 30Q36 33 37 38Z" />
            <circle cx="24" cy="6" r="3" />
            <path d="M28 12L22 20" stroke={detail} />
          </>
        ) : name === 'q' ? (
          <>
            <path d="M12 38 16 29 7 12 18 21 24 7 30 21 41 12 32 29 36 38Z" />
            {[
              [7, 12],
              [24, 7],
              [41, 12],
            ].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="3" />
            ))}
          </>
        ) : (
          <>
            <path d="M24 4V16 M19 8H29" strokeWidth="3.6" />
            <path d="M12 38 16 29Q1 12 17 14Q19 8 24 13 Q29 8 31 14Q47 12 32 29L36 38Z" />
            <path d="M24 16V23 M19 19H29" stroke={detail} />
          </>
        )}
        <path d="M9 41V38Q9 36 13 36H35Q39 36 39 38V41Z" />
        {name !== 'n' && name !== 'p' && <path d="M17 30H31" stroke={detail} strokeWidth="1.5" />}
      </g>
    </svg>
  )
}
const xy = (sq: string) => [sq.charCodeAt(0) - 96.5, 8.5 - Number(sq[1])]
const ids = ['chess-engine', 'chess-evaluation', 'minimax', 'alpha-beta']
function SearchProof({ stage, section }: { stage: number; section: number }) {
  const pruning = stage === 3
  const [a, setA] = useLabState('reply-a', pruning ? 2 : -2)
  const [b, setB] = useLabState('reply-b', pruning ? -1 : 1)
  const [compare, change] = useLabState('show-cutoff', pruning)
  const scores = [4, a, b, 2]
  const left = Math.min(4, a)
  const skip = compare && b <= left
  // When cut off, B's first reply is an upper bound and its second leaf is unnecessary.
  const right = skip ? b : Math.min(b, 2)
  const best = Math.max(left, right)
  const path = left >= right ? 0 : 1
  const note = pruning
    ? [
        'Read left to right. After A, White knows it can secure ' +
          left +
          '. This becomes the lower bound α.',
        skip
          ? 'Black can already hold B to ' +
            b +
            '. Even a better second reply for White cannot raise the minimum.'
          : 'No cutoff here. Move B’s first reply down to ' + left + ' or lower and enable pruning.',
        'From Black’s perspective the upper bound at B is ' +
          -left +
          '. A reply scoring ' +
          -b +
          ' for Black ' +
          (b <= left ? 'reaches that bound.' : 'falls short.'),
        'This search reads ' +
          (skip ? 3 : 4) +
          ' of 4 leaves. Toggle pruning to check that the best score stays ' +
          best +
          '.',
      ]
    : [
        'White chooses between A and B. Black then selects one of two replies. Drag the values below to change the leaves.',
        'Black keeps the smaller result in each pair. White chooses the larger of ' +
          left +
          ' and ' +
          right +
          '.',
        'On branch A the best score from Black’s side is ' +
          -left +
          '. Negating it gives White ' +
          left +
          '. All labels in the diagram use White’s perspective.',
        'The highlighted path is the forecast. White chooses ' +
          (path ? 'B' : 'A') +
          ' and Black can hold the score to ' +
          best +
          '. Change one reply to flip the choice.',
      ]
  return (
    <>
      <svg
        viewBox="0 0 500 227"
        className="proof"
        role="img"
        aria-label={'White can secure ' + best + ' through ' + (path ? 'B' : 'A')}
      >
        {[0, 1].map((j) => {
          const x = 125 + 250 * j,
            chosen = j === path
          return (
            <g key={j}>
              <path d={`M250 32 Q250 60 ${x} 87`} className={chosen ? 'traced' : ''} />
              {scores.slice(2 * j, 2 * j + 2).map((v, i, arr) => {
                const pos = x + (i ? 60 : -60),
                  ignored = skip && j === 1 && i === 1
                const line = chosen && (i === 0 ? arr[0] <= arr[1] : arr[1] < arr[0])
                return (
                  <g key={i} opacity={ignored ? 0.47 : 1}>
                    <path
                      d={`M${x} 108 Q${x} 141 ${pos} 177`}
                      className={line ? 'traced' : ''}
                      strokeDasharray={ignored ? '4 4' : undefined}
                    />
                    <circle cx={pos} cy="181" r="23" fill={line ? 'var(--soft)' : 'var(--side)'} />
                    <text x={pos} y="188">
                      {ignored ? '×' : v}
                    </text>
                  </g>
                )
              })}
              <rect
                x={x - 61}
                y="78"
                rx="22"
                width="122"
                height="42"
                fill={chosen ? 'var(--soft)' : 'var(--side)'}
              />
              <text x={x} y="106">
                {j === 0 ? 'A · ' + left : skip ? 'B ≤ ' + b : 'B · ' + right}
              </text>
            </g>
          )
        })}
        <rect x="171" width="158" height="43" rx="22" fill="var(--ink)" />
        <text x="250" y="28" style={{ fill: 'var(--bg)' }}>
          White · {best}
        </text>
      </svg>
      <Slider label="A · second reply" min={-5} max={5} value={a} onChange={setA} />
      <Slider label="B · first reply" min={-5} max={5} value={b} onChange={setB} />
      {pruning && <Toggle label="Skip proven branches" on={compare} change={() => change(!compare)} />}
      <p aria-live="polite">{note[section]}</p>
    </>
  )
}

function BoardProof({ stage, section }: { stage: number; section: number }) {
  const [turn, show] = useState(0)
  const pin = stage === 0 && section === 1
  const moves = stage ? ['Qxd5', 'exd5'] : pin ? ['Re3'] : ['e4', 'e5']
  const game = restore(positions[stage ? 0 : pin ? 3 : 1].fen, moves.slice(0, turn))
  const score = breakdown(game, 4)
  const explanation = stage
    ? [
        'White has ' +
          score.material +
          ' centipawns of net material. Try the capture, then the recapture. Watch the sign change.',
        'At four centipawns per step toward the center, the net activity term is ' +
          score.activity +
          '. Add it to material to get ' +
          score.total +
          ' for White.',
        'One ply shows a rook won. At two plies the pawn on e6 takes the queen. Stop at each position and compare.',
        'Each piece type and color can occupy a separate binary plane. This position has ' +
          game.board().flat().filter(Boolean).length +
          ' occupied squares across 12 planes.',
      ]
    : [
        'Read the position string below. A slash starts a new rank. Each digit counts empty squares. The next field identifies the player to move.',
        'The white rook must stay on the e-file to shield its king. The highlighted line connects it to the attacking rook.',
        'Advance the moves, then return to Start. The position string must be exactly restored, including the counters.',
        'The current position has ' +
          game.moves().length +
          ' legal moves at depth one. The initial position has 20. Each new move starts a different subtree.',
      ]
  return (
    <>
      <div className="proofBoard">
        <div className="miniChess">
          {game
            .board()
            .flat()
            .map((piece, i) => (
              <div key={i} className={pin && i % 8 === 4 ? 'pinFile' : ''}>
                {piece && <Piece name={piece.type} white={piece.color === 'w'} />}
              </div>
            ))}
        </div>
        <div>
          <div className="micro">{game.turn() === 'w' ? 'White' : 'Black'} to move</div>
          <p>
            <SizedText options={explanation} active={section} />
          </p>
          <div className="mapActions">
            {['Start', ...moves].map((m, j) => (
              <button key={j} aria-pressed={j === turn} onClick={() => show(j)}>
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>
      <code>
        {stage
          ? 'White · ' +
            score.material +
            ' material + (' +
            score.activity +
            ') activity = ' +
            score.total +
            ' cp'
          : game.fen()}
      </code>
    </>
  )
}

export function ChessLab() {
  const { id, paused } = useContext(Course),
    stage = ids.indexOf(lessons[id].id)
  const [scenario, pick] = useLabState('scenario', stage === 0 ? 1 : 0)
  const [history, play] = useLabState<string[]>('history', [])
  const [from, select] = useState<Square | null>(null)
  const [depth, changeDepth] = useLabState('depth', stage === 1 ? 1 : stage === 3 ? 3 : 2)
  const [weight, setWeight] = useLabState('weight', 4),
    [prune, setPrune] = useLabState('prune', true)
  const [promotion, promote] = useLabState('promotion', 0)
  const [branch, choose] = useLabState('branch', 0),
    [step, jump] = useLabState('step', 0)
  const [response, setResponse] = useState<{ key: string; main: Analysis; other?: number }>()
  const { fen, hint } = positions[scenario]
  const key = JSON.stringify({ fen, history, depth, weight, prune })
  const game = useMemo(() => restore(fen, history), [fen, history])
  const end = game.isGameOver()
  const main = response?.key === key ? response.main : undefined
  const candidate = main?.candidates[branch] ?? main?.candidates[0]
  const line = candidate?.line ?? []
  const [automatic, auto] = useState(false)
  const player = usePlay(
    () => jump((v) => v + 1),
    step >= line.length,
    step === 0 ? 3200 : 1450,
    !!from || automatic || !main || end,
  )
  const board = useMemo(
    () => restore(fen, [...history, ...line.slice(0, step)]),
    [fen, history, line, step],
  )
  const boardRef = useRef<HTMLDivElement>(null)
  const previous = useRef(board.fen())
  useLayoutEffect(() => {
    const last = board.history({ verbose: true }).at(-1)
    const start = previous.current
    previous.current = board.fen()
    if (!last || last.before !== start || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      return
    const animate = (from: Square, to: Square) => {
      const a = xy(from),
        b = xy(to)
      const node = boardRef.current?.querySelector<SVGElement>('[data-square="' + to + '"] .piece')
      const unit = (boardRef.current?.clientWidth ?? 0) / 8
      node?.animate(
        [
          { transform: 'translate(' + (a[0] - b[0]) * unit + 'px,' + (a[1] - b[1]) * unit + 'px)' },
          { transform: 'translate(0,0)' },
        ],
        { duration: 290, easing: 'cubic-bezier(.2,.65,.3,1)' },
      )
    }
    animate(last.from, last.to)
    if (last.isKingsideCastle() || last.isQueensideCastle()) {
      const rank = last.to[1],
        ks = last.isKingsideCastle()
      animate(((ks ? 'h' : 'a') + rank) as Square, ((ks ? 'f' : 'd') + rank) as Square)
    }
  }, [board])
  const moving = board.turn() === 'w' ? 'White' : 'Black'
  const legal = from ? board.moves({ square: from, verbose: true }) : []
  const pieces = board.board().flat()
  const next = line[step] ? new Chess(board.fen()).move(line[step]) : null
  const parts = breakdown(board, weight)
  const title = board.isGameOver()
    ? board.isCheckmate()
      ? 'Checkmate'
      : 'Draw'
    : moving + ' to move' + (board.inCheck() ? ' · Check' : '')
  const [compared, mark] = useLabState('compared', false)
  function rewind() {
    player.waitForInput()
    jump(0)
    select(null)
  }
  function commit(moves: string[]) {
    rewind()
    choose(0)
    play(moves)
  }
  function reset(s = stage === 0 ? 1 : 0) {
    commit([])
    pick(s)
    setWeight(4)
    setPrune(true)
    changeDepth(stage === 1 ? 1 : stage === 3 ? 3 : 2)
    promote(0)
    mark(false)
    auto(false)
  }
  useEffect(() => {
    if (paused || end) return
    const worker = new Worker(new URL('./search.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = ({ data }) => setResponse({ ...data, key })
    worker.postMessage(JSON.parse(key))
    return () => worker.terminate()
  }, [key, paused, end])
  useEffect(() => {
    if (automatic && !paused && main && game.turn() === 'b' && main.line[0]) {
      const t = window.setTimeout(() => commit([...history, main.line[0]]), 380)
      return () => clearTimeout(t)
    }
  }, [automatic, paused, key, main])
  function click(square: Square) {
    if (end || (automatic && game.turn() === 'b')) return
    if (step) {
      rewind()
      return
    }
    const move = legal.find(
      (m) => m.to === square && (!m.promotion || m.promotion === ['q', 'r', 'b', 'n'][promotion]),
    )
    if (move) {
      commit([...history, move.san])
      return
    }
    select(from !== square && game.get(square)?.color === game.turn() ? square : null)
  }
  const viewCount = main?.nodes ?? 0
  const other = main ? response?.other : undefined
  const full = prune ? other : viewCount,
    cut = prune ? viewCount : other
  const efficiency = full && cut ? Math.round(100 * (1 - cut / full)) : 0
  const arrow = next && !from ? [...xy(next.from), ...xy(next.to)] : null
  const solved = [
    history.length > 0,
    weight === 0 && scenario === 0,
    scenario === 0 && depth >= 2 && line[0] === 'Qxd5' && step >= 2,
    compared && !!other,
  ][stage]
  return (
    <Lab
      title={title}
      walkthroughTitle={
        ['Position explorer', 'Position score', 'Minimax tree', 'Pruning simulator'][stage]
      }
      walkthrough={(section) =>
        stage < 2 ? (
          <BoardProof stage={stage} section={section} />
        ) : (
          <SearchProof stage={stage} section={section} />
        )
      }
      icon={Cpu}
      heading="Engine settings"
      player={player}
      replay={line.length ? () => jump(0) : undefined}
      reset={() => reset()}
      controls={
        <>
          <Choice
            label="Position"
            options={positions.map((p) => p.label)}
            value={scenario}
            change={reset}
          />
          <Slider
            label="Search depth"
            min={1}
            max={3}
            value={depth}
            display={depth + (depth === 1 ? ' ply' : ' plies')}
            onChange={(v) => {
              rewind()
              choose(0)
              changeDepth(v)
            }}
          />
          {stage === 1 && (
            <Slider
              label="Center bonus"
              min={0}
              max={12}
              value={weight}
              display={weight + ' cp'}
              onChange={(v) => {
                rewind()
                choose(0)
                setWeight(v)
              }}
            />
          )}
          {(scenario === 4 || legal.some((m) => m.promotion)) && (
            <Choice
              label="Promote to"
              options={['Queen', 'Rook', 'Bishop', 'Knight']}
              value={promotion}
              change={promote}
            />
          )}
          <Toggle
            label="Alpha–beta pruning"
            on={prune}
            change={() => {
              rewind()
              choose(0)
              setPrune(!prune)
              mark(true)
            }}
          />
          <Toggle
            label="Engine plays Black"
            on={automatic}
            change={() => {
              rewind()
              auto(!automatic)
            }}
          />
          <div className="row actionLine">
            <button
              className="square"
              title="Undo"
              aria-label="Undo move"
              disabled={!history.length}
              onClick={() => commit(history.slice(0, automatic && game.turn() === 'w' ? -2 : -1))}
            >
              <Undo2 />
            </button>
            <button
              className="primary"
              disabled={!main || end || (automatic && game.turn() === 'b')}
              onClick={() => main && commit([...history, main.line[0]])}
            >
              {end ? 'Game over' : main ? 'Play best move · ' + main.line[0] : 'Searching…'}
            </button>
          </div>
          <p>
            {!history.length
              ? hint
              : 'Choose a piece, then a highlighted square. Scores are shown for the player at the search root.'}
          </p>
        </>
      }
      stats={
        <Stats
          items={
            stage === 1
              ? [
                  ['Material', parts.material + ' cp'],
                  ['Activity', parts.activity + ' cp'],
                  ['White score', parts.total + ' cp'],
                ]
              : stage === 3
                ? [
                    ['Full search', full ? num(full) : '—'],
                    ['With pruning', cut ? num(cut) : '—'],
                    ['Nodes saved', other ? efficiency + '%' : '—'],
                  ]
                : [
                    ['Legal moves', board.moves().length],
                    ['Positions visited', main ? num(main.nodes) : '—'],
                    ['Best score', main ? scoreText(main.score) : '—'],
                  ]
          }
        />
      }
      math={
        <>
          <Formula>
            {
              [
                'perft(P, d) = Σ perft(child, d − 1)',
                'White score = material + activity',
                'V(P) = maxₘ [−V(P after m)]',
                'child window = [−β, −α]',
              ][stage]
            }
          </Formula>
          <p>
            {
              [
                'The leaf contributes one. Counting leaves differs from counting visited nodes. At depth two from the start, full search visits 1 + 20 + 400 = 421 positions including the root.',
                'For each non-king, multiply 7 − |file − 3.5| − |rank − 3.5| by the bonus. White contributes positively and Black negatively.',
                'At one ply a pawn cannot recapture until after the leaf. At two plies the engine sees the rook gained and queen lost. Every new turn reverses the score perspective.',
                'At a node with α = 20 and β = 50, a child score of −60 becomes +60. Since 60 ≥ 50, the parent can already reject this line.',
              ][stage]
            }
          </p>
          <Formula>
            {parts.material} + ({parts.activity}) = {parts.total} cp for White
          </Formula>
          <p>
            The displayed position is worth {parts.total * (board.turn() === 'w' ? 1 : -1)} cp to{' '}
            {moving} before terminal rules and further search.
          </p>
        </>
      }
      challenge={
        [
          'Play a legal move. Try the pinned rook next and explain why you cannot move it sideways.',
          'At the poisoned rook position set the center bonus to zero. Read the pure material difference.',
          'Choose the poisoned rook, set depth to two and trace the Qxd5 branch through Black’s reply.',
          'Switch pruning off or on at depth two or three. Compare the node counts at the same root.',
        ][stage]
      }
      success={solved}
      detail={
        <>
          {main && main.candidates.length > 0 && (
            <SearchTree
              main={main}
              branch={branch}
              choose={(idx) => {
                rewind()
                choose(idx)
                jump(1)
                document.getElementById('board-' + id)?.scrollIntoView({ block: 'center' })
              }}
            />
          )}
          <div className="paper notebook traceInfo">
            <h3>Position record</h3>
            <code>{board.fen()}</code>
            <p>
              {history.length ? history.join('  ·  ') : 'No moves played yet.'}{' '}
              {step > 0 ? 'Tracing a hypothetical line. Return to the root to make a move.' : ''}
            </p>
            {depth > 1 && !!other && (
              <p>
                Full search visits <b>{num(full!)}</b> positions. Alpha–beta visits <b>{num(cut!)}</b> at
                the same depth, saving {efficiency}%.{' '}
                {prune
                  ? 'This run cut off ' +
                    main!.cuts +
                    ' branches and skipped ' +
                    main!.skipped +
                    ' immediate moves.'
                  : ''}
              </p>
            )}
          </div>
          <Reader />
        </>
      }
    >
      <div className="chessStage">
        <div ref={boardRef} className="board" id={'board-' + id} aria-label="Chessboard">
          {pieces.map((p, i) => {
            const sq = squareAt(i),
              target = legal.some((m) => m.to === sq)
            return (
              <button
                key={sq}
                data-square={sq}
                aria-label={
                  sq +
                  (p
                    ? ' ' +
                      (p.color === 'w' ? 'white' : 'black') +
                      ' ' +
                      { p: 'pawn', q: 'queen', k: 'king', b: 'bishop', n: 'knight', r: 'rook' }[p.type]
                    : '') +
                  (target ? ' legal destination' : '')
                }
                className={
                  ((i + Math.floor(i / 8)) % 2 ? 'blackSq' : '') +
                  (from === sq ? ' chosenSq' : '') +
                  (target ? ' legalSq' : '')
                }
                onClick={() => click(sq)}
              >
                {p && <Piece name={p.type} white={p.color === 'w'} />}
                {i % 8 === 0 && <small>{sq[1]}</small>}
                {i >= 56 && <small className="file">{sq[0]}</small>}
              </button>
            )
          })}
          {arrow && (
            <svg className="moveArrow" viewBox="0 0 8 8">
              <defs>
                <marker
                  id={'tip' + id}
                  markerUnits="userSpaceOnUse"
                  markerWidth=".65"
                  markerHeight=".65"
                  refX=".5"
                  refY=".325"
                  orient="auto"
                >
                  <path d="M0 0L.65 .325 0 .65Z" fill="#ef8430" />
                </marker>
              </defs>
              <line
                x1={arrow[0]}
                y1={arrow[1]}
                x2={arrow[2]}
                y2={arrow[3]}
                stroke="#ef8430"
                strokeWidth=".16"
                strokeLinecap="round"
                markerEnd={'url(#tip' + id + ')'}
              />
            </svg>
          )}
        </div>
        <div className="branches">
          <div className="kicker">{from ? 'Legal targets' : 'Search tree'}</div>
          {from ? (
            <>
              <h3>
                {from} · {legal.length} moves
              </h3>
              <p>Choose a highlighted square to play.</p>
            </>
          ) : end ? (
            <p>{game.isCheckmate() ? 'The king has no escape.' : 'Draw under the demo rules.'}</p>
          ) : !main ? (
            <div className="skeleton replySkeleton" role="status">
              <span>Exploring replies…</span>
              <i aria-hidden="true" />
              <i aria-hidden="true" />
            </div>
          ) : (
            <>
              <div className="moveList">
                {main.candidates.map((b, i) => (
                  <button
                    className={branch === i ? 'current' : ''}
                    key={b.line[0]}
                    onClick={() => {
                      rewind()
                      choose(i)
                    }}
                  >
                    <b>{b.line[0]}</b>
                    <span>
                      {b.bound ? '≤ ' : ''}
                      {scoreText(b.score)}
                    </span>
                  </button>
                ))}
              </div>
              <small>{main.rootSide === 1 ? 'White' : 'Black'} score · ≤ upper bound</small>
              <div className="row variation">
                {['Root', ...line].map((v, i) => (
                  <button
                    key={i}
                    aria-pressed={step === i}
                    onClick={() => {
                      player.waitForInput()
                      jump(i)
                    }}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <small>
                {step
                  ? 'Preview only. Tap the board to return to your position.'
                  : 'Pick a move to trace its reply.'}
              </small>
            </>
          )}
        </div>
      </div>
    </Lab>
  )
}
