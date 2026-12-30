export const buildTerms = {
  FEN: [
    'Forsyth–Edwards Notation encodes a chess position.',
    'Six fields describe placement, active color, castling rights, en passant, halfmove clock and fullmove number. Store move history separately for repetition.',
    'A placement digit 3 skips three empty squares on that rank.',
  ],
  Ply: [
    'One turn by one player.',
    'A White move and Black reply together consume two plies.',
    'Qxd5 followed by exd5 is a two-ply line.',
  ],
  Perft: [
    'A count of legal move sequences at a fixed depth.',
    'Recursively make every legal move and undo it after counting the child positions. Use this to test move generation.',
    'The initial position has 400 two-ply sequences.',
  ],
  'Search tree': [
    'A branching representation of future states.',
    'Children represent actions taken in the parent. Separate branches can reach the same state.',
    'The initial chess position has twenty legal children.',
  ],
  'Evaluation function': [
    'An estimate of the value of a position.',
    'A heuristic combines features. A trained evaluator can learn from labeled positions. Keep its sign convention consistent with the search.',
    'A rook advantage contributes 500 centipawns here.',
  ],
  Centipawn: [
    'One hundredth of a pawn in a conventional score.',
    'This unit is convenient for comparing moves. It is not a probability of winning.',
    'A score of +150 corresponds to a nominal pawn and a half.',
  ],
  'Horizon effect': [
    'A search misses consequences beyond its stopping depth.',
    'A capture may look safe if the reply falls just outside the search. Extending forcing sequences can help.',
    'A seemingly free rook is defended by a pawn.',
  ],
  Minimax: [
    'Choose the best worst-case outcome against an optimal opponent.',
    'Maximizing and minimizing levels alternate. A heuristic at limited depth makes the result an estimate.',
    'A guaranteed +1 beats a move whose worst reply leaves −2.',
  ],
  Negamax: [
    'A zero-sum minimax formulation using sign changes.',
    'Evaluate from the side to move and negate each child value when returning to its parent.',
    'An opponent score of −2 becomes +2 for you.',
  ],
  'Principal variation': [
    'The sequence of best moves found by a search.',
    'It describes a forecast under best play at the chosen depth. A deeper search may change it.',
    'At depth two the line contains a move and the predicted reply unless the game ends earlier.',
  ],
  'Alpha–beta pruning': [
    'Skip continuations that cannot improve the current minimax decision.',
    'A bound is sufficient to refute a candidate. Good move ordering can reduce work substantially.',
    'After securing +3, you can reject a branch once an opponent reply limits you to +1.',
  ],
  'Semantic segmentation': [
    'Assign a class to every pixel.',
    'A model predicts spatially aligned scores. Neighboring objects of the same class may share one mask.',
    'Mark each conveyor pixel as part or background.',
  ],
  CBAM: [
    'Convolutional Block Attention Module.',
    'It refines a feature tensor by sequential channel and spatial multiplication using learned gates.',
    'An eight-channel bridge gets eight channel weights and a spatial grid shared across channels.',
  ],
  'U-Net': [
    'An encoder–decoder architecture with matching-resolution skip connections.',
    'Coarse features provide context while encoder features carry fine spatial detail to the decoder.',
    'A pooled 16 × 16 grid is restored to 32 × 32 and joined to the first encoder output.',
  ],
  'Feature map': [
    'A spatial grid of learned responses.',
    'Each convolution output channel responds to a learned pattern at each location.',
    'Four filters create four maps from the same image.',
  ],
  'Skip connection': [
    'A path between nonadjacent layers.',
    'The receiving block can add or concatenate earlier features. Tensor shapes must match for the chosen operation.',
    'The tiny U-Net concatenates four encoder maps with eight decoder maps.',
  ],
  'Channel attention': [
    'Input-dependent scaling of feature channels.',
    'CBAM uses average and maximum summaries over space and a shared MLP. The output broadcasts across height and width.',
    'A gate of 0.6 changes an activation of 5 to 3.',
  ],
  'Spatial attention': [
    'Input-dependent scaling of spatial locations.',
    'CBAM pools across channels and learns a spatial filter. The same spatial weight affects every channel at a location.',
    'A 16 × 16 spatial gate has 256 weights per image.',
  ],
  'Dice score': [
    'Twice the overlap divided by the sum of predicted and true sizes.',
    'For binary masks compute 2TP / (2TP + FP + FN). Define how empty masks are treated.',
    'Eight correct positive pixels, two extra and two missed give 0.8.',
  ],
  IoU: [
    'Intersection over union.',
    'Count pixels present in both masks and divide by pixels present in either mask.',
    'Eight correct, two extra and two missed give 8/12.',
  ],
  Ablation: [
    'An experiment removing a component to assess its contribution.',
    'Hold data and evaluation choices fixed. Removing a block before training and bypassing it at inference answer different questions.',
    'Compare U-Net and U-Net with CBAM across paired seeds.',
  ],
  'Collaborative filtering': [
    'Recommend items from patterns across users.',
    'User-based methods find similar histories and combine their preferences.',
    'Two viewers like the same movies, so one viewer’s unseen favorite becomes a candidate for the other.',
  ],
  'Cold start': [
    'Insufficient interaction history for a user or item.',
    'Content features, a popularity fallback or a short preference survey can help.',
    'A new member has no ratings from which to estimate similarity.',
  ],
  'Hit rate': [
    'Fraction of queries with a relevant result within a cutoff.',
    'A larger cutoff generally makes hits easier. Report the candidate pool and cutoff.',
    'Three of five viewers find their held-out favorite in the top two, giving 60%.',
  ],
  'Reciprocal rank': [
    'One divided by the rank of the first relevant item.',
    'Use zero if no relevant result appears. Mean reciprocal rank averages across queries.',
    'A relevant film in fourth place contributes 0.25.',
  ],
  'Anomaly detection': [
    'Identify observations that depart from a reference pattern.',
    'A high score signals unusual data. It needs investigation before being treated as a fault.',
    'A motor is hot despite very low vibration.',
  ],
  Covariance: [
    'How two measurements vary together.',
    'Average the product of their centered deviations. Positive values indicate a tendency to rise together.',
    'Motor temperature and vibration can both increase with load.',
  ],
  'Mahalanobis distance': [
    'A distance accounting for scale and correlation.',
    'Take the square root of the centered vector times the inverse covariance times the centered column vector.',
    'Across a narrow data cloud, a small movement can be highly unusual.',
  ],
}
