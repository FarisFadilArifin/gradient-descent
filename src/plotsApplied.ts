import { plot, fmt, type Experiment } from './experiments.ts'

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))
const same = (a: number, b: number) => Math.abs(a - b) < 1e-8
const compare = (a: number, b: number, more: string, less: string, tie: string) =>
  same(a, b) ? tie : a > b ? more : less
const gate = (peak: number) => sigmoid(0.5 * peak - 3)
const confidence = (overlap: number) => overlap / (overlap + 5)
const roundPercent = (x: number) => fmt(x * 100) + '%'

const applied: Record<string, Experiment> = {
  clustering: plot(
    'Where should the courier stop?',
    'Homes sit at blocks 1, 3 and 8. Move one pickup point. Compare total squared walking distance with its value at the mean.',
    'Pickup block',
    [0, 9, 0.1, 6],
    [
      ['Squared cost', (x) => 26 + 3 * (x - 4) ** 2],
      ['Cost at mean', () => 26],
    ],
    (x) =>
      'The signed offsets are ' +
      [1, 3, 8].map((h) => fmt(h - x)).join(', ') +
      '. ' +
      (x === 4
        ? 'They sum to zero. The cost is as low as it can go.'
        : 'Moving ' +
          fmt(Math.abs(x - 4)) +
          ' blocks from the mean adds 3 × ' +
          fmt(Math.abs(x - 4)) +
          '² = ' +
          fmt(3 * (x - 4) ** 2) +
          ' to the cost. Try the same distance on the other side.'),
  ),
  forecast: plot(
    'When does the weekly pattern stop helping?',
    'The bakery sold 50 items yesterday and 80 last Monday. Change today’s sales to find where the two forecasts miss by the same amount.',
    'Monday sales',
    [35, 95, 1, 76],
    [
      ['Yesterday’s error', (x) => Math.abs(50 - x)],
      ['Weekly error', (x) => Math.abs(80 - x)],
    ],
    (x) =>
      'The absolute errors are |' +
      x +
      ' − 50| and |' +
      x +
      ' − 80|. ' +
      compare(
        x,
        65,
        'Last Monday was closer.',
        'Yesterday was closer.',
        'At 65 both forecasts miss by 15.',
      ) +
      ' Check several Mondays before picking a rule.',
  ),
  pipelines: plot(
    'Explain a change in the error rate',
    'Routine tickets have a 5% error rate and urgent ones 25%. Keep both rates fixed. Can changes in the mix alone explain an observed rate of 16%?',
    'Urgent tickets (%)',
    [0, 100, 1, 40],
    [
      ['Expected error (%)', (x) => 5 + 0.2 * x],
      ['Observed error (%)', () => 16],
    ],
    (x) =>
      'Out of 1,000 tickets, expect ' +
      fmt(2.5 * x) +
      ' urgent mistakes and ' +
      fmt(0.5 * (100 - x)) +
      ' routine ones. ' +
      compare(
        x,
        55,
        'The mix predicts more mistakes than observed.',
        'The mix leaves ' + fmt(110 - 2 * x) + ' extra mistakes unexplained.',
        'The totals agree. Opposing changes inside the groups can still cancel.',
      ),
  ),
  decisions: plot(
    'How much lift pays for the reminders?',
    'Send 1,000 reminders at $0.40 each. Every extra attendee brings in $20. Change the attendance gain in percentage points and find the break-even point.',
    'Attendance lift (points)',
    [0, 6, 0.1, 3],
    [
      ['Extra revenue ($)', (x) => 200 * x],
      ['Reminder bill ($)', () => 400],
    ],
    (x) =>
      'An extra ' +
      fmt(x) +
      ' percentage points means ' +
      fmt(x * 10) +
      ' additional attendees. ' +
      compare(
        x,
        2,
        'This leaves $' + fmt(200 * x - 400) + ' after the bill.',
        'Revenue falls $' + fmt(400 - 200 * x) + ' short.',
        'Exactly 20 additional attendees cover the bill.',
      ) +
      ' Use the gain over a comparable untreated group.',
  ),
  'chess-engine': plot(
    'What does one extra ply cost?',
    'In two toy positions, every turn offers exactly three or four legal moves. Assume no game ends early. Extend both trees and count paths at exactly that depth.',
    'Depth in plies',
    [0, 7, 1, 4],
    [
      ['3 choices per ply', (x) => 3 ** x],
      ['4 choices per ply', (x) => 4 ** x],
    ],
    (x) =>
      x === 0
        ? 'At zero plies, staying at the starting position counts as one empty path in either tree.'
        : 'The wider tree has 4 raised to ' +
          x +
          ' = ' +
          4 ** x +
          ' paths. That is ' +
          fmt((4 / 3) ** x) +
          ' times the narrower count. Actual chess counts add the child totals because their legal move counts can differ.',
  ),
  'chess-evaluation': plot(
    'How many pawns compensate for a trade?',
    'You can keep one rook worth five pawns or take a bishop worth three plus some pawns. Assume all other pieces cancel. Find the material tie.',
    'Pawns with bishop',
    [0, 6, 1, 1],
    [
      ['Bishop and pawns', (x) => 3 + x],
      ['Rook', () => 5],
    ],
    (x) =>
      'The trade changes your balance by 3 + ' +
      x +
      ' − 5 = ' +
      (x - 2) +
      ' pawn units. ' +
      compare(
        x,
        2,
        'The bishop side leads on material.',
        'The rook side leads on material.',
        'Material is tied. Look for a passed pawn or an open file to distinguish the positions.',
      ),
  ),
  minimax: plot(
    'Can one bad reply ruin an attractive move?',
    'Move A offers the opponent a choice between giving you 9 or the slider value. Move B guarantees 4. Change the second reply and watch the guarantee.',
    'Second reply to A',
    [-4, 12, 1, 1],
    [
      ['A guarantee', (x) => Math.min(x, 9)],
      ['B guarantee', () => 4],
    ],
    (x) =>
      'Your opponent chooses the smaller of 9 and ' +
      x +
      ', leaving ' +
      Math.min(x, 9) +
      '. ' +
      compare(
        x,
        4,
        'Choose A. Once the reply reaches 9, improving it further cannot help.',
        'Choose B. The enticing 9 depends on a mistake.',
        'Both moves guarantee 4. The opponent can deny you 9.',
      ),
  ),
  'alpha-beta': plot(
    'How early can the search quit?',
    'A previous move guarantees 6. One of eight replies to a new move leaves you only 3. Each other reply gives 9. Change the position of the bad reply in search order.',
    'Position of reply worth 3',
    [1, 8, 1, 2],
    [
      ['With pruning', (x) => x],
      ['Full search', () => 8],
    ],
    (x) =>
      'After ' +
      x +
      ' of 8 replies, the opponent can hold you to at most 3. That is below 6. You skip ' +
      (8 - x) +
      ' evaluations and keep the previous move. Changing the order affects the work while the decision stays fixed.',
  ),
  cbam: plot(
    'Can the strongest feature lose?',
    'An edge has response 8 and channel gate 0.75. A texture has response 5 and channel gate 0.6 at a separate location with spatial gate 0.8. Vary only the edge’s spatial gate.',
    'Edge spatial gate',
    [0, 1, 0.01, 0.5],
    [
      ['Edge output', (x) => 6 * x],
      ['Texture output', () => 2.4],
    ],
    (x) =>
      'The edge passes 8 × 0.75 × ' +
      x +
      ' = ' +
      fmt(6 * x) +
      '. Texture passes 5 × 0.6 × 0.8 = 2.4. ' +
      compare(
        x,
        0.4,
        'The edge stays ahead.',
        'The spatial gate reverses the original order.',
        'At this gate both signals reach the next layer with equal strength.',
      ),
  ),
  unet: plot(
    'How expensive is a skip connection?',
    'A decoder has 10 channels. Its 3 × 3 convolution produces 8 channels with biases. Concatenate saved encoder channels before the convolution. How many weights does each one add?',
    'Extra skip channels',
    [0, 20, 1, 6],
    [
      ['Joined parameters', (x) => 8 * (9 * (10 + x) + 1)],
      ['No skip', () => 728],
    ],
    (x) =>
      'Each of 8 filters sees ' +
      (10 + x) +
      ' input channels and one bias. Each extra channel adds 8 × 9 = 72 weights. Here the skip adds ' +
      72 * x +
      '. Repeating pixels to upsample the feature map adds no weights itself.',
  ),
  'channel-attention': plot(
    'Can a peak open a gate when the mean stays fixed?',
    'Four readings sum to 8. Set the largest and spread the rest evenly. Compare a gate using both mean and peak to one replacing the peak with a second copy of the mean. Use g(x) = x/2 − 2.',
    'Peak reading',
    [2, 8, 0.1, 6],
    [
      ['Mean and peak', (x) => gate(x)],
      ['Mean twice', () => gate(2)],
    ],
    (x) =>
      'Each other reading is ' +
      fmt((8 - x) / 3) +
      '. The mean stays 2, so g(mean) + g(peak) = −1 + ' +
      fmt(x / 2 - 2) +
      ' = ' +
      fmt(x / 2 - 3) +
      '. ' +
      compare(
        x,
        6,
        'The peak pushes the sigmoid above half.',
        'The gate stays below half.',
        'A zero score opens the gate halfway.',
      ),
  ),
  'spatial-attention': plot(
    'Where does a stripe begin?',
    'The center pixel has response 6. Give its two neighbors the same adjustable response. The gate applies a sigmoid to the three-pixel mean minus 3. Compare an isolated pixel with zero neighbors.',
    'Response of each neighbor',
    [0, 6, 0.1, 3],
    [
      ['Changing neighbors', (x) => sigmoid((6 + 2 * x) / 3 - 3)],
      ['Isolated center', () => sigmoid(-1)],
    ],
    (x) =>
      'The local mean is (' +
      x +
      ' + 6 + ' +
      x +
      ') ÷ 3 = ' +
      fmt((6 + 2 * x) / 3) +
      '. ' +
      compare(
        x,
        1.5,
        'The gate now passes more than half the center signal.',
        'Even a strong center loses over half its signal.',
        'A mean of 3 cancels the bias exactly.',
      ) +
      ' Try the same center with and without neighbors.',
  ),
  'segmentation-training': plot(
    'Do two overlap metrics reward the same improvements?',
    'The part covers 50 pixels. Your mask marks 40. Dice counts the overlap twice. Intersection over union (IoU) divides the overlap by the number of distinct pixels in either shape.',
    'Correctly marked pixels',
    [0, 40, 1, 30],
    [
      ['Dice', (x) => (2 * x) / 90],
      ['IoU', (x) => x / (90 - x)],
    ],
    (x) =>
      'Dice counts ' +
      2 * x +
      ' matches across 90 mask entries. IoU counts ' +
      x +
      ' matches across ' +
      (90 - x) +
      ' distinct marked or true pixels. ' +
      (x === 40
        ? 'All marked pixels are correct, yet 10 pixels of the part are missing.'
        : 'There are ' + (40 - x) + ' false marks and ' + (50 - x) + ' missed pixels.'),
  ),
  recommender: plot(
    'When should a perfect match outrank a good match?',
    'A perfect match scores 1. Another viewer scores 0.8 across 20 films. Multiply each score by the number of shared films divided by that number plus 5.',
    'Films shared with the perfect match',
    [1, 30, 1, 2],
    [
      ['Perfect, adjusted', (x) => confidence(x)],
      ['Good, adjusted', () => 0.64],
    ],
    (x) =>
      'The perfect match keeps ' +
      x +
      ' ÷ ' +
      (x + 5) +
      ' = ' +
      roundPercent(confidence(x)) +
      ' of its score. ' +
      (x >= 9
        ? 'That beats 0.8 × 20 ÷ 25 = 0.64.'
        : 'The broader evidence still wins. Try nine shared films.') +
      ' The constant 5 sets how quickly trust grows.',
  ),
  'neighbor-scores': plot(
    'What if one enthusiastic neighbor is your only evidence?',
    'You usually give three stars. One neighbor rated this film two stars above their usual rating. The second rule adds another vote for your usual rating with a weight of 0.5.',
    'Similarity',
    [0.01, 1, 0.01, 0.1],
    [
      ['Regularized stars', (x) => 3 + (2 * x) / (x + 0.5)],
      ['Plain stars', () => 5],
    ],
    (x) =>
      'The ordinary lift is (2 × ' +
      x +
      ') ÷ ' +
      x +
      ' = 2. Adding the baseline weight changes the denominator to ' +
      fmt(x + 0.5) +
      ', leaving a lift of ' +
      fmt((2 * x) / (x + 0.5)) +
      ' stars. Weak evidence now moves the score less.',
  ),
  ranking: plot(
    'How far can a favorite fall before a metric notices?',
    'A hit earns a point if the film appears in the first five. Reciprocal rank gives one divided by its position. Here both give zero once the film leaves the screen.',
    'Favorite’s rank',
    [1, 10, 1, 3],
    [
      ['Hit at 5', (x) => (x <= 5 ? 1 : 0)],
      ['Reciprocal rank at 5', (x) => (x <= 5 ? 1 / x : 0)],
    ],
    (x) =>
      x <= 5
        ? 'The target appears on screen. A hit earns 1 while reciprocal rank earns 1 ÷ ' +
          x +
          ' = ' +
          fmt(1 / x) +
          '. Average each score across viewers to compare two systems.'
        : 'Rank ' +
          x +
          ' falls beyond the first five. Both scores vanish. If the song was missing from the retrieved set, reordering alone cannot rescue it.',
  ),
  'anomaly-detection': plot(
    'When does a mild reading become suspicious?',
    'Heat stays one standard deviation above average. Change standardized vibration. Compare the largest individual deviation with the sensor gap divided by its usual spread of 0.5.',
    'Vibration (standard deviations)',
    [-2, 2, 0.05, -1],
    [
      ['Gap score', (x) => Math.abs(1 - x) / 0.5],
      ['Largest individual', (x) => Math.max(1, Math.abs(x))],
    ],
    (x) =>
      'The gap is |1 − (' +
      x +
      ')| = ' +
      fmt(Math.abs(1 - x)) +
      '. ' +
      (x < -0.5
        ? 'It exceeds three usual spreads even though each sensor is within two of its own.'
        : 'It stays within three usual spreads.') +
      ' Move through +1 to see why the gap alone misses a joint rise.',
  ),
  mahalanobis: plot(
    'Which direction is more surprising?',
    'Both (+1, +1) and (+1, −1) are √2 units from the center before whitening. Change the healthy correlation ρ. Try zero, then reverse the sign.',
    'Correlation ρ',
    [-0.95, 0.95, 0.01, 0.9],
    [
      ['Together', (x) => Math.sqrt(2 / (1 + x))],
      ['Opposed', (x) => Math.sqrt(2 / (1 - x))],
    ],
    (x) =>
      'The two variances are 1 + ρ = ' +
      fmt(1 + x) +
      ' and 1 − ρ = ' +
      fmt(1 - x) +
      '. Divide √2 by each standard deviation. ' +
      compare(
        x,
        0,
        'The opposing pair departs from a narrower band.',
        'The pair moving together now looks more unusual.',
        'The axes have equal spread and ordinary distance returns.',
      ),
  ),
  'alert-policy': plot(
    'When is a noisier queue worth the time?',
    'The sensitive policy gives 12 false alarms and 1 miss. The medium policy gives 4 false alarms and 2 misses. False alarms cost $5 each. Find the cost per miss that makes both policies tie.',
    'Cost of a miss ($)',
    [0, 90, 1, 30],
    [
      ['Sensitive cost ($)', (x) => 60 + x],
      ['Medium cost ($)', (x) => 20 + 2 * x],
    ],
    (x) =>
      'Sensitivity buys one avoided miss worth $' +
      x +
      ' for eight extra alarms costing $40. ' +
      compare(
        x,
        40,
        'Sensitive saves $' + (x - 40) + ' against medium.',
        'Medium saves $' + (40 - x) + ' against sensitive.',
        'The policies tie at $100. Consider review capacity.',
      ) +
      ' Recheck the chosen rule on fresh data.',
  ),
}
export default applied
