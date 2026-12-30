import { short, type Trace } from './traceSpec.ts'

const gate = (z: number) => 1 / (1 + Math.exp(-z))
const sq = (x: number) => x * x

export default {
  'chess-engine': {
    title: 'How many moves does the pinned rook really have?',
    setup:
      'White has a king on e1 and a rook on e2. Put the black king on a8 and slide the attacking black rook down the e-file, counting only White’s rook moves.',
    control: 'Black rook rank',
    range: [3, 8, 1, 8],
    steps: (r) => {
      const up = r - 2
      return [
        [
          'Quiet advances',
          r + ' − 2 − 1',
          r - 3,
          'squares',
          'Count empty squares strictly between e2 and the attacker. The white king blocks a move downward.',
        ],
        [
          'Include capture',
          r - 3 + ' + 1',
          up,
          'moves',
          'Capturing the attacker ends the pin. It is still legal to move a pinned piece along the line.',
        ],
        [
          'Before king safety',
          up + ' + 4 + 3',
          up + 7,
          'moves',
          'Four squares lie to the left of e2 and three to the right. The rook’s movement rule allows them all.',
        ],
        [
          'After king safety',
          up + 7 + ' − 7',
          up,
          'moves',
          'Every sideways move exposes e1. Reject those seven branches before counting positions one ply deeper.',
        ],
      ]
    },
    read: (r) =>
      r === 3
        ? 'The rooks touch. Capturing on e3 is the only legal rook move.'
        : 'With the attacker on e' +
          r +
          ', the number of legal rook moves is ' +
          (r - 2) +
          '. One captures the attacker. The others stay on the e-file.',
  },
  'chess-evaluation': {
    title: 'Which attacker can afford the recapture?',
    setup:
      'Keep the d5 rook worth five pawns and its defender on e6. Change the value of White’s attacker, holding all other material out of the balance.',
    control: 'Attacker value in pawns',
    range: [1, 9, 1, 9],
    steps: (v) => [
      [
        'Before capture',
        v + ' − 5',
        v - 5,
        'pawns',
        'Count the two pieces involved from White’s point of view. The defending pawn survives the exchange.',
      ],
      [
        'After taking rook',
        '(' + (v - 5) + ') + 5',
        v,
        'pawns',
        'White gains the rook’s entire value. A shallow search can stop here.',
      ],
      [
        'After pawn reply',
        v + ' − ' + v,
        0,
        'pawns',
        'Black removes the attacking piece. Neither of the two original pieces remains.',
      ],
      [
        'Net change',
        '0 − (' + (v - 5) + ')',
        5 - v,
        'pawns',
        'Subtract the initial balance. An ending score of zero can be a gain, a loss or a fair trade.',
      ],
    ],
    read: (v) =>
      v === 5
        ? 'The two pieces trade evenly. Other features must break the tie.'
        : v < 5
          ? 'A cheaper attacker earns ' + (5 - v) + ' pawns even after the recapture.'
          : 'The first move still wins five on paper, yet completing the exchange costs White ' +
            (v - 5) +
            ' in net material.',
  },
  minimax: {
    title: 'Can one extra turn rescue the capture?',
    setup:
      'Every score is from White’s perspective. After the capture, Black can allow +5 or spring the −4 trap. White can then keep −4 or find a reply worth the selected score. After the quiet move, Black chooses between leaving White +1 or +2.',
    control: 'White’s new reply in pawns',
    range: [-6, 8, 1, -4],
    steps: (x) => {
      const rescue = Math.max(-4, x),
        take = Math.min(5, rescue)
      return [
        [
          'White replies',
          'max(−4, ' + x + ')',
          rescue,
          'pawns',
          'Start at the deepest decision. White can ignore a newly discovered move that makes things worse.',
        ],
        [
          'Black after capture',
          'min(5, ' + rescue + ')',
          take,
          'pawns',
          'Black anticipates White’s best reply and chooses the lower final result.',
        ],
        [
          'Black after quiet',
          'min(1, 2)',
          1,
          'pawns',
          'The quiet move is unchanged. It supplies the benchmark for judging the rescue.',
        ],
        [
          'White at the root',
          'max(' + take + ', 1)',
          Math.max(take, 1),
          'pawns',
          'Back up the guaranteed results of the two first moves. White now chooses the higher guarantee.',
        ],
      ]
    },
    read: (x) =>
      x > 5
        ? 'Black avoids the rescue entirely and concedes five. A stronger reply no longer lifts the root score.'
        : x > 1
          ? 'The rescue changes White’s first move. Capturing now guarantees ' + x + ' pawns.'
          : x === 1
            ? 'Both first moves guarantee one. A search may return either.'
            : 'White still prefers the quiet move. Look for the first reply that changes that choice.',
  },
  'alpha-beta': {
    title: 'How much proof do we need to skip a reply?',
    setup:
      'Black can answer White’s first move with a variable score or +5. The second move offers Black +2 then +100. Visit leaves in that order and keep the first move on ties.',
    control: 'First leaf in pawns',
    range: [-2, 7, 1, 3],
    steps: (x) => {
      const alpha = Math.min(x, 5),
        cut = alpha >= 2
      return [
        [
          'Guaranteed first move',
          'min(' + x + ', 5)',
          alpha,
          'pawns',
          'Both replies have been checked. This exact score establishes the best alternative so far, called alpha.',
        ],
        [
          'Room to improve',
          '2 − (' + alpha + ')',
          2 - alpha,
          'pawns',
          'Black can already limit the second move to two. If this upper bound cannot exceed alpha, skip the remaining reply.',
        ],
        [
          'Leaves visited',
          '2 + 1 + ' + (cut ? 0 : 1),
          cut ? 3 : 4,
          'leaves',
          cut
            ? 'The +100 leaf cannot improve White’s choice. Black can always play the reply worth two.'
            : 'The second move might win. Inspect the last reply in case it lowers the branch below alpha.',
        ],
        [
          'Root score',
          cut ? 'keep ' + alpha : 'max(' + alpha + ', min(2, 100))',
          Math.max(alpha, 2),
          'pawns',
          cut
            ? 'The first move is at least as good as the bound. Use its exact score.'
            : 'With both replies examined, the second move guarantees two and overtakes the first.',
        ],
      ]
    },
    read: (x) =>
      x === 2
        ? 'Equality closes the search window. This is safe for finding one best move, but another move could tie.'
        : x < 2
          ? 'Alpha is below two. The search must pay for all four leaves.'
          : 'The first move is strong enough to eliminate a quarter of the leaf evaluations.',
  },
  cbam: {
    title: 'How many gate values can one pair of masks replace?',
    setup:
      'Give the camera 64 feature channels on a square grid. Change the side length and compare one independent gate per feature with one channel vector and one shared spatial map.',
    control: 'Grid width in pixels',
    range: [1, 32, 1, 16],
    steps: (x) => {
      const n = x * x
      return [
        [
          'Locations',
          x + ' × ' + x,
          n,
          'pixels',
          'Every channel covers the same grid. Doubling the width and height creates four times as many locations.',
        ],
        [
          'Independent mask',
          '64 × ' + n,
          64 * n,
          'values',
          'An unrestricted mask can choose a distinct multiplier for every channel at every pixel.',
        ],
        [
          'Two shared masks',
          '64 + ' + n,
          64 + n,
          'values',
          'Each feature reads a channel weight and a location weight. Their product provides its effective multiplier.',
        ],
        [
          'Count ratio',
          64 * n + ' ÷ ' + (64 + n),
          (64 * n) / (64 + n),
          '×',
          'Divide the independent count by the two shared counts together. This compares generated mask values, excluding network parameters and runtime.',
        ],
      ]
    },
    read: (x) =>
      x === 1
        ? 'A single pixel needs 64 independent values. Sharing adds a redundant 65th value.'
        : x === 8
          ? 'There are as many locations as channels. The two masks split their 128 values evenly.'
          : 'At width ' +
            x +
            ', each location shares one spatial multiplier across 64 channels. The ratio approaches 64 as the grid grows.',
  },
  unet: {
    title: 'What does the skip cost when the kernel grows?',
    setup:
      'Scale the opening example up from 4 + 8 channels to six full-resolution encoder channels and ten enlarged decoder channels. Keep eight output filters and one bias per filter. Change only the side of each square kernel.',
    control: 'Kernel width in pixels',
    range: [1, 7, 2, 3],
    steps: (x) => {
      const n = x * x
      return [
        [
          'Joined depth',
          '6 + 10',
          16,
          'channels',
          'Concatenation puts both stacks at each location. Enlarging the decoder grid did not change its channel count.',
        ],
        [
          'Kernel footprint',
          x + ' × ' + x,
          n,
          'pixels',
          'Every filter reads this many neighboring positions in each of the sixteen channels.',
        ],
        [
          'One filter',
          n + ' × 16 + 1',
          n * 16 + 1,
          'parameters',
          'Each input needs its own weight. One bias shifts the entire output map.',
        ],
        [
          'Whole layer',
          '8 × ' + (n * 16 + 1),
          8 * (n * 16 + 1),
          'parameters',
          'Each output channel has its own filter. Spatial locations reuse the same weights.',
        ],
        [
          'Skip alone',
          '8 × ' + n + ' × 6',
          48 * n,
          'extra',
          'The skip adds six input channels to every filter. The number of outputs stays fixed, so it adds no biases.',
        ],
      ]
    },
    read: (x) =>
      x === 1
        ? 'A 1 × 1 filter mixes channels at a single pixel. It can combine skip and decoder evidence without seeing any neighbors.'
        : 'The skip costs ' +
          48 * x * x +
          ' extra weights at this width. Doubling the image dimensions would increase computation while keeping this weight count fixed.',
  },
  'channel-attention': {
    title: 'Can a quiet cell change the strongest response?',
    setup:
      'Use the opening map [0, 0, 2, 6]. Change the first zero and keep the peak at six. For this calculation the shared score is g(x) = x/2 − 2.',
    control: 'First cell response',
    range: [0, 6, 0.5, 0],
    steps: (x) => {
      const mean = (x + 8) / 4,
        a = mean / 2 - 2,
        z = a + 1,
        weight = gate(z)
      return [
        [
          'Average',
          '(' + x + ' + 0 + 2 + 6) ÷ 4',
          mean,
          '',
          'One cell’s change reaches the mean with only one quarter of its size.',
        ],
        [
          'Mean branch',
          mean + ' ÷ 2 − 2',
          a,
          '',
          'Apply the same rule that will read the maximum. These illustrative weights differ from the opening diagram.',
        ],
        [
          'Combined score',
          a + ' + (6 ÷ 2 − 2)',
          z,
          '',
          'The maximum contributes one for the entire sweep. All new evidence comes through the average.',
        ],
        [
          'Shared gain',
          '1 ÷ (1 + exp(−' + z + '))',
          weight,
          '',
          'A zero logit gives exactly half strength. This gate multiplies every cell in the channel.',
        ],
        [
          'Last cell',
          '6 × ' + short(weight),
          6 * weight,
          '',
          'The final input never changed, yet the whole channel acquired a new scale.',
        ],
      ]
    },
    read: (x) =>
      x === 0
        ? 'The two summary scores cancel. Even the peak is halved.'
        : x === 6
          ? 'Two cells now tie for the maximum. The maximum branch still contributes exactly one.'
          : 'Raising just the first cell by ' +
            x +
            ' raises the combined score by ' +
            short(x / 8) +
            ' through the average branch.',
  },
  'spatial-attention': {
    title: 'Which channel controls a shared spatial multiplier?',
    setup:
      'At one pixel seven channels each read 2. Vary the eighth response. Give the mean and maximum equal weight, set all off-center weights to zero and subtract 3.',
    control: 'Eighth channel response',
    range: [0, 10, 0.5, 6],
    steps: (x) => {
      const mean = (14 + x) / 8,
        peak = Math.max(2, x),
        score = (mean + peak) / 2 - 3,
        weight = gate(score)
      return [
        [
          'Mean across channels',
          '(7 × 2 + ' + x + ') ÷ 8',
          mean,
          '',
          'The mean sees all eight channels at the chosen pixel. It spreads a single change across the stack.',
        ],
        [
          'Peak across channels',
          'max(2, ' + x + ')',
          peak,
          '',
          'The largest response stays fixed until the moving channel overtakes the others.',
        ],
        [
          'Center score',
          '(' + mean + ' + ' + peak + ') ÷ 2 − 3',
          score,
          '',
          'Only the two center weights are active in this example. A learned filter can also use neighboring summaries.',
        ],
        [
          'Spatial weight',
          'sigmoid(' + score + ')',
          weight,
          '',
          'One score becomes one multiplier for this entire location.',
        ],
        [
          'First channel',
          '2 × ' + short(weight),
          2 * weight,
          '',
          'Follow a channel whose original value stays two. This isolates the indirect effect of the eighth channel.',
        ],
      ]
    },
    read: (x) =>
      x === 2
        ? 'All channels now tie. A small increase changes both summaries. A decrease changes only the mean.'
        : x < 2
          ? 'The seven other channels hold the maximum at two. Each added unit moves the logit by just 1/16.'
          : 'The moving channel sets the maximum. Each added unit now shifts the logit by 9/16.',
  },
  'segmentation-training': {
    title: 'Why can loss change while the predicted mask stays perfect?',
    setup:
      'Two pixels have labels [1, 0] and probabilities [0.8, p]. Change p and threshold at 0.5. Here the target is nonempty, so omit the smoothing constant.',
    control: 'Background pixel probability',
    range: [0, 1, 0.05, 0.4],
    steps: (x) => {
      const mass = 0.8 + x,
        score = 1.6 / (mass + 1)
      return [
        [
          'Soft intersection',
          '0.8 × 1 + ' + short(x) + ' × 0',
          0.8,
          '',
          'The background probability can never count toward the numerator because its label is zero.',
        ],
        [
          'Predicted area',
          '0.8 + ' + short(x),
          mass,
          'pixels',
          'Even a weak background prediction contributes to the total foreground mass.',
        ],
        [
          'Soft Dice',
          '1.6 ÷ (' + short(mass) + ' + 1)',
          score,
          '',
          'Double the overlap, then divide by the combined predicted and true areas.',
        ],
        [
          'Training loss',
          '1 − ' + short(score),
          1 - score,
          '',
          'Smaller is better. Any increase in the background probability raises this loss.',
        ],
        [
          'Hard Dice',
          '2 ÷ (' + (x >= 0.5 ? 2 : 1) + ' + 1)',
          2 / (x >= 0.5 ? 3 : 2),
          '',
          'Only probabilities at least one half count as foreground in this second calculation.',
        ],
      ]
    },
    read: (x) =>
      x >= 0.5
        ? 'Both pixels are marked. Hard Dice is stuck at two thirds even as the soft loss changes.'
        : 'The hard mask is perfect. Soft loss still sees the missing 0.2 on the positive pixel and ' +
          short(x) +
          ' on the background.',
  },
  recommender: {
    title: 'What can one more shared film do to a perfect match?',
    setup:
      'Append a third rating to [5, 3] and [4, 2]. Viewer A gives it 4. Change viewer B’s rating and recompute both centered vectors across the three films.',
    control: 'Viewer B’s third rating in stars',
    range: [1, 5, 0.5, 3],
    steps: (x) => {
      const b = (6 + x) / 3,
        c = x - b,
        norm = Math.hypot(4 - b, 2 - b, c)
      return [
        [
          'New B mean',
          '(4 + 2 + ' + x + ') ÷ 3',
          b,
          'stars',
          'Subtract this new mean from all three ratings. The old two-film mean may no longer apply.',
        ],
        [
          'New B deviation',
          x + ' − ' + short(b),
          c,
          'stars',
          'A’s third rating equals A’s own mean of four. B may feel very differently about the same film.',
        ],
        [
          'Dot product',
          '(4 − ' + short(b) + ') − (2 − ' + short(b) + ')',
          2,
          '',
          'A’s centered vector is [1, −1, 0]. The third film has zero direct contribution, and the two mean terms cancel.',
        ],
        [
          'B length',
          '√(' + short(sq(4 - b)) + ' + ' + short(sq(2 - b)) + ' + ' + short(sq(c)) + ')',
          norm,
          '',
          'Square all three centered deviations. A rating that contributes zero to the dot product still changes the denominator.',
        ],
        [
          'Similarity',
          '2 ÷ (√2 × ' + short(norm) + ')',
          2 / (Math.SQRT2 * norm),
          '',
          'Divide by both lengths. A’s length stays fixed, so B’s length determines the entire change in similarity.',
        ],
      ]
    },
    read: (x) =>
      x === 3
        ? 'Both viewers rated the extra film at their own average. Their centered directions still match perfectly.'
        : 'B’s rating moved ' +
          short(Math.abs(x - 3)) +
          (x < 3 ? ' below the old mean.' : ' above the old mean.') +
          ' An equal shift to the other side produces the same similarity.',
  },
  'neighbor-scores': {
    title: 'Can an enthusiastic reviewer lower your forecast?',
    setup:
      'Your baseline is 3. Neighbor A gives this film 4 stars with weight 0.8. Change A’s average across earlier films while B stays one below their own mean with weight 0.2. Use no extra baseline weight yet.',
    control: 'A’s usual rating in stars',
    range: [2, 5, 0.25, 3],
    steps: (x) => {
      const lift = 4 - x,
        first = 0.8 * lift,
        sum = first - 0.2
      return [
        [
          'A’s surprise',
          '4 − ' + x,
          lift,
          'stars',
          'Compare A’s rating with their own habits. A four can be a disappointment for a generous reviewer.',
        ],
        [
          'A’s contribution',
          '0.8 × (' + lift + ')',
          first,
          'stars',
          'The stronger similarity gives A four times as much influence per star as B.',
        ],
        [
          'Combined lift',
          short(first) + ' + 0.2 × (−1)',
          sum,
          'stars',
          'B pulls the prediction down by 0.2. A must contribute at least that much to cancel it.',
        ],
        [
          'Your forecast',
          '3 + (' + short(sum) + ') ÷ (0.8 + 0.2)',
          3 + sum,
          'stars',
          'Normalize the weighted deviations, then add your own baseline to return to your rating scale.',
        ],
      ]
    },
    read: (x) =>
      x === 3.75
        ? 'A’s quarter-star lift exactly offsets B’s one-star disappointment.'
        : x < 3.75
          ? 'A’s four is sufficiently unusual to pull the estimate above your usual three.'
          : x >= 4
            ? 'A gave four stars but rated at or below their own norm. The two neighbors together pull you below three.'
            : 'A liked the film slightly more than usual, yet B’s negative contribution outweighs that small lift.',
  },
  ranking: {
    title: 'How much can hiding failed searches inflate MRR?',
    setup:
      'Three listeners find their first relevant songs at ranks 1, 2 and 4 within five slots. Add listeners with no hit and compare the correct average with one calculated only among successes.',
    control: 'Listeners with no visible hit',
    range: [0, 9, 1, 2],
    steps: (n) => [
      [
        'Total reward',
        '1 + 1/2 + 1/4 + ' + n + ' × 0',
        1.75,
        '',
        'Each missing favorite contributes zero. Adding a failed search does not change the sum.',
      ],
      [
        'All listeners',
        '3 + ' + n,
        3 + n,
        'listeners',
        'Everyone who saw a list belongs in the denominator. Count a failed search once.',
      ],
      [
        'MRR at five',
        '1.75 ÷ ' + (3 + n),
        1.75 / (3 + n),
        '',
        'Average reciprocal rank across all listeners, including failures.',
      ],
      [
        'Successes only',
        '1.75 ÷ 3',
        1.75 / 3,
        '',
        'Filtering to hits before averaging measures placement conditional on finding something.',
      ],
      [
        'Inflation factor',
        short(1.75 / 3) + ' ÷ ' + short(1.75 / (3 + n)),
        (3 + n) / 3,
        '×',
        'Dividing the conditional score by the overall score cancels total reward. The factor is the reciprocal of the hit rate.',
      ],
    ],
    read: (n) =>
      n === 0
        ? 'Every listener has a visible hit. The two calculations coincide.'
        : 'The hit-only score stays fixed even as ' +
          n +
          ' of ' +
          (3 + n) +
          ' listeners see nothing relevant. Report coverage beside any conditional score.',
  },
  'anomaly-detection': {
    title: 'Can a dangerous-looking jump vanish from the gap score?',
    setup:
      'Start from the opening readings (+1, −1) in units of each sensor’s healthy spread. Add the same shift to both. For this log use the measured gap spread of 0.5 and mean zero. The opening correlation of 0.9 would instead imply a spread of √(2 − 2 × 0.9) ≈ 0.447.',
    control: 'Shared shift in standard deviations',
    range: [-6, 6, 0.5, 0],
    steps: (x) => {
      const h = 1 + x,
        v = x - 1
      return [
        ['Heat', '1 + (' + x + ')', h, 'σ', 'The added shift is measured on the standardized scale.'],
        [
          'Vibration',
          '−1 + (' + x + ')',
          v,
          'σ',
          'Both sensors receive exactly the same signed change.',
        ],
        [
          'Absolute gap',
          '|' + h + ' − (' + v + ')|',
          Math.abs(h - v),
          '',
          'Subtracting the readings removes the entire common shift.',
        ],
        [
          'Gap score',
          '2 ÷ 0.5',
          4,
          '',
          'The detector still notices the original disagreement. It receives no new evidence about how far both sensors moved together.',
        ],
        [
          'Largest deviation',
          'max(|' + h + '|, |' + v + '|)',
          Math.max(Math.abs(h), Math.abs(v)),
          'σ',
          'Check each individual deviation as a second signal. Compare the change in this number with the unchanged gap score.',
        ],
      ]
    },
    read: (x) =>
      x === 0
        ? 'The disagreement alone is striking. Each sensor is only one standard deviation from its own mean.'
        : 'Both standardized readings shifted by ' +
          x +
          ' while the disagreement score stayed at four. Monitor shared movement separately.',
  },
  mahalanobis: {
    title: 'How can distance change without moving farther from the center?',
    setup:
      'Keep the ordinary distance at √2 and healthy correlation at 0.9. Rotate the observation from the shared direction (+1, +1) toward the disagreement direction (+1, −1).',
    control: 'Angle from shared direction in degrees',
    range: [0, 90, 5, 90],
    steps: (angle) => {
      const rad = (angle * Math.PI) / 180
      const u = angle === 90 ? 0 : Math.SQRT2 * Math.cos(rad),
        w = Math.SQRT2 * Math.sin(rad)
      const a = (u * u) / 1.9,
        b = (w * w) / 0.1
      return [
        [
          'Along the band',
          '√2 × cos(' + angle + '°)',
          u,
          '',
          'A projection measures how much of the original vector points along the healthy cloud’s long axis.',
        ],
        [
          'Across the band',
          '√2 × sin(' + angle + '°)',
          w,
          '',
          'The two squared projections still sum to two. Rotation leaves ordinary distance unchanged.',
        ],
        [
          'Shared cost',
          short(u) + '² ÷ 1.9',
          a,
          '',
          'The variance along the band is 1 + 0.9. A given squared displacement contributes less along this broad direction.',
        ],
        [
          'Contrast cost',
          short(w) + '² ÷ 0.1',
          b,
          '',
          'The narrow variance is 1 − 0.9. The same squared displacement here costs nineteen times as much.',
        ],
        [
          'Distance',
          '√(' + short(a) + ' + ' + short(b) + ')',
          Math.sqrt(a + b),
          '',
          'Add both contributions before taking the square root. Their sum is the squared Mahalanobis distance.',
        ],
      ]
    },
    read: (x) =>
      x === 0
        ? 'Identical signed readings produce no contrast cost. Only their common movement counts.'
        : x === 90
          ? 'The full displacement lies across the narrow band. The distance reaches √20, about 4.47.'
          : x === 45
            ? 'The squared projections are equal. The contrast direction accounts for 95% of the total squared distance.'
            : 'At ' +
              x +
              '° the ordinary distance stays at √2. More rotation toward disagreement raises the cost because that direction has less healthy variation.',
  },
  'alert-policy': {
    title: 'When is investigating cheaper than waiting?',
    setup:
      'One incident has a calibrated probability of being a fault. Inspecting a healthy machine costs $5. Skipping a real fault costs $30. The other two outcomes cost zero in this simplified example.',
    control: 'Chance of fault (%)',
    range: [0, 100, 1, 20],
    steps: (x) => {
      const p = x / 100,
        inspect = 5 * (1 - p),
        wait = 30 * p
      return [
        [
          'Healthy probability',
          '100 − ' + x,
          100 - x,
          '%',
          'The inspection fee applies only to a false alarm in this example.',
        ],
        [
          'Inspect',
          '5 × ' + (100 - x) + ' ÷ 100',
          inspect,
          'dollars',
          'Weight the cost of a wasted inspection by the chance that the machine is healthy.',
        ],
        [
          'Wait',
          '30 × ' + x + ' ÷ 100',
          wait,
          'dollars',
          'A missed fault costs six times as much as a false alarm, so even a modest fault probability can matter.',
        ],
        [
          'Expected saving',
          short(wait) + ' − ' + short(inspect),
          wait - inspect,
          'dollars',
          'Positive savings favor dispatch. A negative result means waiting is cheaper under these assumptions.',
        ],
      ]
    },
    read: (x) =>
      x === 14
        ? 'Waiting is still cheaper by $0.10. Try increasing the chance by one percentage point.'
        : x === 15
          ? 'Inspection now saves $0.25 in expectation. The tie lies between 14% and 15%.'
          : x < 15
            ? 'At ' +
              x +
              '%, a dispatch costs more on average. A high anomaly score alone does not establish a calibrated probability.'
            : 'At ' +
              x +
              '%, inspection has positive expected value. If capacity binds, compare that saving with other available jobs.',
  },
} satisfies Record<string, Trace>
