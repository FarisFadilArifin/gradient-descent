import { Chess, type PieceSymbol, type Square } from 'chess.js'
export { positions } from './positions.ts'
export const values: Record<PieceSymbol, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 }
export const MATE = 100000
export function breakdown(game: Chess, strength: number) {
  let material = 0,
    activity = 0
  for (const piece of game.board().flat()) {
    if (!piece) continue
    const side = piece.color === 'w' ? 1 : -1
    material += side * values[piece.type]
    const x = piece.square.charCodeAt(0) - 97,
      y = Number(piece.square[1]) - 1
    if (piece.type !== 'k') activity += side * (7 - Math.abs(x - 3.5) - Math.abs(y - 3.5)) * strength
  }
  return { material, activity, total: material + activity }
}
export type Setup = { fen: string; history: string[]; depth: number; weight: number; prune: boolean }
export function restore(fen: string, moves: string[]) {
  const game = new Chess(fen)
  moves.forEach((move) => game.move(move))
  return game
}
export type Branch = {
  score: number
  line: string[]
  bound: boolean
  replies?: number
  possible?: number
}
export function analyze({ fen, history, depth, weight, prune }: Setup) {
  const game = restore(fen, history),
    candidates: Branch[] = []
  let nodes = 0,
    cuts = 0,
    skipped = 0
  const rootSide = game.turn() === 'w' ? 1 : -1
  function search(left: number, alpha: number, beta: number): Branch {
    nodes++
    const sign = game.turn() === 'w' ? 1 : -1
    if (game.isCheckmate()) return { score: -MATE + depth - left, line: [], bound: false }
    if (game.isDraw()) return { score: 0, line: [], bound: false }
    if (left === 0) return { score: sign * breakdown(game, weight).total, line: [], bound: false }
    const moves = game.moves({ verbose: true })
    const priority = (m: (typeof moves)[number]) =>
      m.san.endsWith('#')
        ? 100000
        : (m.captured ? values[m.captured] * 10 - values[m.piece] : 0) +
          (m.promotion ? values[m.promotion] : 0)
    moves.sort((a, b) => priority(b) - priority(a))
    let best: Branch = { score: -Infinity, line: [], bound: false }
    for (const [i, m] of moves.entries()) {
      game.move(m)
      const child = search(left - 1, -beta, -alpha)
      game.undo()
      const score = -child.score,
        line = [m.san, ...child.line]
      // At root a fail-low search only establishes an upper bound on that move.
      if (left === depth)
        candidates.push({
          score,
          line,
          bound: prune && score <= alpha && child.bound,
          replies: child.replies,
          possible: child.possible,
        })
      if (score > best.score) best = { score, line, bound: false }
      best.replies = i + 1
      best.possible = moves.length
      alpha = Math.max(score, alpha)
      if (prune && alpha >= beta) {
        if (i + 1 < moves.length) {
          cuts++
          skipped += moves.length - i - 1
        }
        best.bound = true
        break
      }
    }
    return best
  }
  const result = search(depth, -Infinity, Infinity)
  candidates.sort((a, b) => b.score - a.score)
  return { rootSide, score: result.score, line: result.line, nodes, cuts, skipped, candidates }
}
export type Analysis = ReturnType<typeof analyze>
export function scoreText(score: number) {
  if (Math.abs(score) > MATE - 200)
    return (score < 0 ? '−' : '') + 'Mate ' + Math.ceil((MATE - Math.abs(score)) / 2)
  return (score > 0 ? '+' : '') + (score / 100).toFixed(2)
}
export function squareAt(index: number) {
  return ('abcdefgh'[index % 8] + (8 - Math.floor(index / 8))) as Square
}
