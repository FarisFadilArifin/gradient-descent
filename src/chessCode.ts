import { positions } from './positions.ts'

export const positionTable = ['example,fen', ...positions.map((p) => p.label + ',' + p.fen)].join('\n')
export const chessPractice = {
  extension:
    'Add a time budget and iterative deepening. Only commit the last fully searched depth. Try capture extensions at quiet leaves and measure tactical errors on unseen positions. For a learned evaluator, split labeled positions by game, train a score predictor and compare its move choices against this baseline.',
  steps: [
    `import chess

def perft(board, depth):
    if depth == 0:
        return 1
    count = 0
    for move in list(board.legal_moves):
        board.push(move)
        count += perft(board, depth - 1)
        board.pop()
    return count

def position(label):
    return chess.Board(df.loc[df.example == label, "fen"].iloc[0])

start = position("Starting position")
assert [perft(start, d) for d in (1, 2, 3)] == [20, 400, 8902]
print(start)
print([start.san(move) for move in start.legal_moves])
assert chess.Move.from_uci("e2d2") not in position("Pinned rook").legal_moves`,
    `VALUES = {chess.PAWN:100, chess.KNIGHT:320, chess.BISHOP:330,
          chess.ROOK:500, chess.QUEEN:900, chess.KING:0}
MATE = 100000

def evaluate(board, weight=4):
    white_score = 0
    for square, piece in board.piece_map().items():
        file = chess.square_file(square)
        rank = chess.square_rank(square)
        center = 7 - abs(file - 3.5) - abs(rank - 3.5)
        bonus = 0 if piece.piece_type == chess.KING else weight * center
        white_score += (1 if piece.color else -1) * (VALUES[piece.piece_type] + bonus)
    return white_score if board.turn == chess.WHITE else -white_score

def search(board, depth, prune=True, weight=4):
    nodes = 0
    cuts = 0
    def visit(left, alpha, beta):
        nonlocal nodes, cuts
        nodes += 1
        if board.is_checkmate():
            return -MATE + depth - left, []
        if (board.is_stalemate() or board.is_insufficient_material() or
            board.is_fifty_moves() or board.is_repetition(3)):
            return 0, []
        if left == 0:
            return evaluate(board, weight), []
        best, line = -float("inf"), []
        moves = sorted(board.legal_moves, key=board.is_capture, reverse=True)
        for i, move in enumerate(moves):
            board.push(move)
            reply, continuation = visit(left-1, -beta, -alpha)
            board.pop()
            score = -reply
            if score > best:
                best, line = score, [move] + continuation
            alpha = max(alpha, best)
            if prune and alpha >= beta:
                if i + 1 < len(moves):
                    cuts += 1
                break
        return best, line
    score, line = visit(depth, -float("inf"), float("inf"))
    return score, line, nodes, cuts

board = position("Poisoned rook")
for d in (1, 2):
    score, pv, nodes, cuts = search(board, d)
    print(d, score, board.variation_san(pv), nodes, cuts)
assert board.san(search(board, 1)[1][0]) == "Qxd5"
assert board.san(search(board, 2)[1][0]) != "Qxd5"`,
    `for name in df.example:
    board = position(name)
    original = board.fen()
    full = search(board, 2, prune=False)
    fast = search(board, 2)
    assert full[0] == fast[0] and fast[2] <= full[2]
    assert board.fen() == original
    print(name, board.variation_san(fast[1]), "nodes", full[2], "to", fast[2])

board = position("Mate in one")
board.push(search(board, 2)[1][0])
assert board.is_checkmate()

# A playable loop in a notebook. Run play() in a new cell.
def play(depth=2):
    board = chess.Board()
    while not board.is_game_over() and not board.is_fifty_moves() and not board.is_repetition(3):
        print(board)
        if board.turn == chess.WHITE:
            text = input("Your move in SAN, or quit > ")
            if text == "quit":
                return
            try:
                board.push_san(text)
            except ValueError:
                print("Try a legal move such as e4")
        else:
            move = search(board, depth)[1][0]
            print("Engine plays", board.san(move))
            board.push(move)
    print(board.result(claim_draw=True))`,
  ],
}
