export const positions = [
  {
    label: 'Poisoned rook',
    fen: '6k1/6p1/4p3/3r4/8/8/6P1/3Q2K1 w - - 0 1',
    hint: 'White can take the rook on d5. Look at the pawn on e6 before committing.',
  },
  {
    label: 'Starting position',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    hint: 'White starts with 16 pawn moves and four knight moves. Select e2 and move to e4.',
  },
  {
    label: 'Mate in one',
    fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    hint: 'The black king has no escape squares on the seventh rank. Can you deliver check on the back rank?',
  },
  {
    label: 'Pinned rook',
    fen: '4r1k1/8/8/8/8/8/4R3/4K3 w - - 0 1',
    hint: 'Select the rook on e2. Moving sideways would expose the king, so horizontal moves disappear.',
  },
  {
    label: 'Pawn promotion',
    fen: '7k/P7/8/8/8/8/6K1/8 w - - 0 1',
    hint: 'Push the a-pawn and choose a promotion. Compare a queen with a lone knight.',
  },
]
