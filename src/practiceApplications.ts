import type { GuidedPractice } from './guidedPractice'

const rounded = (value: number) => String(+value.toFixed(2))
const rookSquares = ['e2', 'f2', 'e3']
const swing = [0, 5, -4]

export const applicationLessons: Record<string, GuidedPractice> = {
  clustering: {
    intuition: 'Picture three shoppers on a number line, with a flag for each group.',
    question: 'Which flag is closer to the third shopper?',
    setup:
      'The flags start at 2 and 8. Each step means $10. Leave the shoppers at 2 and 9 in place and change what the third shopper spent.',
    control: 'Spending in tens of dollars',
    range: [2, 9, 1, 4],
    stops: [
      [4, '$40'],
      [5, '$50'],
      [6, '$60'],
    ],
    labels: ['Steps to flag A at 2', 'Steps to flag B at 8'],
    values: (x) => [Math.abs(x - 2), Math.abs(x - 8)],
    explain: (x, a, b) => [
      a === b
        ? 'Both flags are equally close.'
        : a < b
          ? 'This shopper joins group A.'
          : 'This shopper joins group B.',
      a === b
        ? 'Choose a tie rule before moving the flags. If ties go to A, the new A flag is halfway between 2 and 5.'
        : a < b
          ? `Move A to the average of 2 and ${x}, which is ${(2 + x) / 2}. Only 9 belongs to B, so B moves to 9.`
          : `Only 2 belongs to A. Move B to the average of ${x} and 9, which is ${(x + 9) / 2}.`,
    ],
    quiz: [
      'Shoppers at 2 and 4 join A. Where does its flag move?',
      ['2, where it started', '3, their average', '4, the larger amount'],
      1,
      'The closest flag decides who joins. Then the shoppers in that group set its new position. Halfway between 2 and 4 is 3.',
    ],
  },
  forecast: {
    intuition:
      'Imagine ordering flour on Sunday night, before anyone knows how many loaves Monday will sell.',
    question: 'Which guess came closer on Monday?',
    setup:
      'Lock in both guesses on Sunday night. Last Monday suggests 80 loaves and Sunday’s sales suggest 50. Now reveal different Monday totals.',
    control: 'Loaves sold on Monday',
    range: [50, 80, 1, 76],
    stops: [
      [60, '60 sold'],
      [65, '65 sold'],
      [76, '76 sold'],
    ],
    labels: ['Miss using last Monday', 'Miss using Sunday'],
    values: (x) => [Math.abs(80 - x), Math.abs(50 - x)],
    explain: (x, a, b) => [
      a === b
        ? 'Both guesses miss by 15 loaves.'
        : a < b
          ? 'Last Monday gives the closer guess.'
          : 'Sunday gives the closer guess.',
      `At ${x} sold, 80 is ${a} above the total and 50 is ${b} below it. We only use Monday’s result to check the guesses.`,
    ],
    quiz: [
      'The bakery sold 76 loaves. Which forecast missed by just 4?',
      ['Last Monday’s 80', 'Sunday’s 50', 'Both guesses'],
      0,
      'Count the distance to 76. The weekly guess is 4 high and Sunday’s guess is 26 low. Both were available before Monday.',
    ],
  },
  pipelines: {
    intuition:
      'A sudden change in who visits the shop is a clue to investigate before changing the model.',
    question: 'How different is today’s traffic?',
    setup:
      'During training, 20 out of every 100 visits came from phones. Compare that with each stage of the release. Keep the total at 100 visits.',
    control: 'Phone visits per 100',
    range: [20, 45, 1, 22],
    stops: [
      [22, 'First release'],
      [30, 'Week 1'],
      [45, 'Week 2'],
    ],
    labels: ['Phones during training', 'Phones now'],
    values: (x) => [20, x],
    explain: (x, a, b) => [
      b === a ? 'The phone share matches training.' : `${b - a} more phone visits per 100.`,
      `That leaves ${100 - x} visits from other devices. Check that visits were counted the same way, then compare prediction errors on each device.`,
    ],
    quiz: [
      'Phone visits rose from 20 to 45 per 100. What have we learned so far?',
      [
        'The model makes 25 more errors',
        'The phone counter must be broken',
        'The recorded mix changed, and we need to check why',
      ],
      2,
      'The visit counts tell us which devices were recorded. To judge the predictions we also need actual outcomes.',
    ],
  },
  decisions: {
    intuition: 'A call only earns its keep if it changes what a customer would have done.',
    question: 'Do the calls pay for themselves?',
    setup:
      'Call 100 customers at $3 each. Compare with 100 similar customers chosen at random to receive no call. Each extra customer who stays is worth $50.',
    control: 'Extra customers who stayed in the called group',
    range: [0, 12, 1, 10],
    stops: [
      [4, '4 extra'],
      [6, '6 extra'],
      [10, '10 extra'],
    ],
    labels: ['Estimated benefit', 'Cost of all calls'],
    values: (x) => [50 * x, 300],
    unit: '$',
    explain: (x, a, b) => [
      a === b
        ? 'Six extra customers cover the bill.'
        : a > b
          ? `Estimated profit of $${a - b}.`
          : `Estimated loss of $${b - a}.`,
      `The difference between groups is ${x}. Multiply by $50, then subtract the $300 paid for all 100 calls. A small trial can be noisy.`,
    ],
    quiz: [
      '70 people stayed in the called group and 66 in the equally large comparison group. What is the estimated result?',
      ['$200 profit', '$100 loss', '$300 profit'],
      1,
      'The difference is 4 customers. Their $200 benefit falls $100 short of the $300 bill.',
    ],
  },
  'chess-engine': {
    intuition: 'A rook can slide along a row or column, but its own king must be safe after the move.',
    question: 'Which square keeps the king safe?',
    setup:
      'White’s king sits on e1. A black rook looks down the same column from e8. Try the white rook on each square. A 1 means yes and a 0 means no.',
    control: 'Rook position (0 = e2, 1 = f2, 2 = e3)',
    range: [0, 2, 1, 0],
    stops: [
      [0, 'Start · e2'],
      [1, 'Sideways · f2'],
      [2, 'Forward · e3'],
    ],
    labels: ['Rook blocks the attack', 'King is exposed'],
    values: (x) => (x === 1 ? [0, 1] : [1, 0]),
    explain: (x) => [
      x === 1
        ? 'Reject the sideways move.'
        : x === 0
          ? 'The rook protects its king.'
          : 'Moving forward keeps the king safe.',
      x === 1
        ? 'On f2 the rook leaves the e column. Black can attack e1, so undo the move.'
        : `On ${rookSquares[x]} the white rook is still between e8 and e1. It blocks the attack.`,
    ],
    quiz: [
      'Why can the white rook slide from e2 to e3 but not to f2?',
      [
        'The rook on e3 still blocks the attack',
        'Rooks can only move forward',
        'The square f2 is outside the board',
      ],
      0,
      'Both are one-square moves. Only e3 keeps the rook in the column shielding the king.',
    ],
  },
  'chess-evaluation': {
    intuition: 'A captured rook looks like a bargain until you see what the opponent takes in return.',
    question: 'Who gains after the reply?',
    setup:
      'Count gains and losses from the start in pawn units. White takes a rook worth 5. Then Black takes the white queen worth 9. Advance one move at a time.',
    control: 'Moves played',
    range: [0, 2, 1, 1],
    stops: [
      [0, 'Before'],
      [1, 'Take rook'],
      [2, 'Lose queen'],
    ],
    labels: ['Change for White', 'Change for Black'],
    values: (x) => [swing[x], -swing[x] || 0],
    explain: (x) => [
      ['Neither side has gained yet.', 'White is up 5 so far.', 'White loses 4 overall.'][x],
      [
        'The starting position is our reference. A zero here means no change.',
        'Black lost the rook, so the same exchange is worth −5 from Black’s side. Now try the reply.',
        'White gains 5 and loses 9. Black sees the opposite change, a gain of 4.',
      ][x],
    ],
    quiz: [
      'White gains a rook and loses a queen. What is the change from Black’s side?',
      ['−4', '+5', '+4'],
      2,
      'Black lost 5 and gained 9. That leaves a gain of 4, the opposite of White’s loss.',
    ],
  },
  minimax: {
    intuition: 'Try sitting on the other side of the board before choosing your move.',
    question: 'Which move guarantees White more?',
    setup:
      'Every score is for White. After a capture, Black can leave White 5 or the score you pick. After a quiet move, Black can leave 1 or 2. Black always chooses the lower score.',
    control: 'Second reply to the capture',
    range: [-4, 5, 1, -4],
    stops: [
      [-4, 'Reply −4'],
      [1, 'Reply 1'],
      [3, 'Reply 3'],
    ],
    labels: ['Capture guarantees', 'Quiet move guarantees'],
    values: (x) => [Math.min(5, x), 1],
    explain: (x, a, b) => [
      a === b ? 'Both moves guarantee 1.' : a > b ? 'White should capture.' : 'The quiet move is safer.',
      `Black can hold the capture to ${a} and the quiet move to 1. White takes the better of those two guarantees.`,
    ],
    quiz: [
      'The capture can lead to 5 or −4. The quiet move can lead to 1 or 2. What can White guarantee?',
      ['5 by capturing', '1 by playing quietly', '2 by playing quietly'],
      1,
      'Black chooses −4 after the capture or 1 after the quiet move. White prefers 1 to −4.',
    ],
  },
  'alpha-beta': {
    intuition: 'One bad reply can be enough to rule out a move without checking every possibility.',
    question: 'Can we skip the unseen reply?',
    setup:
      'White already has a move worth at least 3. For the next move, reveal one reply Black could choose. We only need to find a strictly better move.',
    control: 'Score of Black’s revealed reply',
    range: [0, 6, 1, 2],
    stops: [
      [2, 'Reply 2'],
      [3, 'Reply 3'],
      [4, 'Reply 4'],
    ],
    labels: ['First move guarantees', 'Most the next move can guarantee'],
    values: (x) => [3, x],
    explain: (x, a, b) => [
      b <= a ? 'Skip the remaining reply.' : 'Keep searching.',
      b <= a
        ? `Black can hold White to ${x} or less. Even a great unseen reply cannot force Black to give up more than 3.`
        : `Black could give White ${x}, but the unseen reply might be worse for White. Check it before switching moves.`,
    ],
    quiz: [
      'The first move guarantees 3. Black can hold the next move to 2. What can the unseen reply change?',
      [
        'It can make the next guarantee even lower',
        'It can raise the guarantee above 3',
        'It can remove Black’s option of 2',
      ],
      0,
      'Black can always choose 2. Another option can only keep or lower the score White can count on.',
    ],
  },
  cbam: {
    intuition: 'To trace a round part, the model has to answer “does this belong?” at every pixel.',
    question: 'How many scores do the pictures need?',
    setup:
      'One 32 × 32 picture has 32 rows of 32 pixels. Give every pixel one score for how likely it is to belong to the round part. Add more pictures of the same size.',
    control: 'Pictures in the group',
    range: [1, 4, 1, 1],
    stops: [
      [1, 'One picture'],
      [2, 'Two pictures'],
      [4, 'Four pictures'],
    ],
    labels: ['Scores per picture', 'Scores in the whole group'],
    values: (x) => [1024, 1024 * x],
    explain: (x, a, b) => [
      `${x} × 1 × 32 × 32 gives ${b.toLocaleString('en-US')} scores.`,
      'Read those four numbers as pictures, scores per pixel, rows and columns. All the pattern maps inside the model feed this one final score per pixel.',
    ],
    quiz: [
      'The model uses eight internal maps and predicts one score per pixel. How many final scores does one 32 × 32 picture need?',
      ['1', '8,192', '1,024'],
      2,
      'The result is one grid of 32 rows and 32 columns. The eight internal maps help decide what goes into that grid.',
    ],
  },
  unet: {
    intuition:
      'A small picture shows the overall shape, while an earlier full-size copy can still tell you where the edge was.',
    question: 'What grows when saved detail returns?',
    setup:
      'Start with eight maps enlarged back to 32 × 32. Stack up to four earlier maps of the same size alongside them. Each map gives one extra clue at each pixel.',
    control: 'Saved maps brought back',
    range: [0, 4, 1, 0],
    stops: [
      [0, 'No saved maps'],
      [2, 'Add two'],
      [4, 'Add four'],
    ],
    labels: ['Enlarged maps', 'Maps in the full stack'],
    values: (x) => [8, 8 + x],
    explain: (x, a, b) => [
      `${b} clues per pixel on the same 32 × 32 grid.`,
      x === 0
        ? 'Enlarging a blurry picture alone cannot recover a lost edge. Try adding the saved maps.'
        : `Stacking ${x} saved maps beside the original ${a} gives ${b}. The model can now use earlier detail to place an edge.`,
    ],
    quiz: [
      'Four saved 32 × 32 maps join eight enlarged 32 × 32 maps. What reaches the decoder?',
      ['Twelve 32 × 32 maps', 'Eight 36 × 36 maps', 'One 32 × 32 map'],
      0,
      'Stacking keeps the same rows and columns. Each of the four extra maps supplies one more number at every location.',
    ],
  },
  'channel-attention': {
    intuition:
      'One dimmer can turn down a whole pattern while leaving its brightest spot in the same place.',
    question: 'Does every spot use the same multiplier?',
    setup:
      'The map has four readings, 0, 0, 2 and 6. The model picked a gate near 0.731. Override it to see what happens to the two bright spots.',
    control: 'Fraction of each signal kept',
    range: [0, 1, 0.001, 0.731],
    stops: [
      [0.5, 'Keep half'],
      [0.731, 'Model gate'],
      [1, 'Keep all'],
    ],
    labels: ['Spot that started at 2', 'Spot that started at 6'],
    values: (x) => [2 * x, 6 * x],
    explain: (x, a, b) => [
      x === 0
        ? 'The entire map goes dark.'
        : 'The peak is still three times as bright as the smaller signal.',
      `Both spots use ${x}. The first goes from 2 to ${rounded(a)} and the peak goes from 6 to ${rounded(b)}. The two zeros stay zero.`,
    ],
    quiz: [
      'The gate keeps half of the map. What happens to readings 2 and 6?',
      ['They both become 3', 'They become 1 and 3', 'Only the peak changes'],
      1,
      'One channel gate applies the same fraction everywhere. Half of 2 is 1 and half of 6 is 3.',
    ],
  },
  'spatial-attention': {
    intuition: 'At a single location, eight maps can offer eight different clues about the same pixel.',
    question: 'Which clue stands out at this pixel?',
    setup:
      'Stay at one location. Seven maps each read 2. Change the eighth reading. The model keeps an average and a peak at this spot before checking nearby spots.',
    control: 'Eighth map at the same pixel',
    range: [2, 8, 1, 6],
    stops: [
      [2, 'All equal'],
      [6, 'One reads 6'],
      [8, 'One reads 8'],
    ],
    labels: ['Average across eight maps', 'Largest reading'],
    values: (x) => [(14 + x) / 8, x],
    explain: (x, a, b) => [
      a === b ? 'All eight maps agree.' : 'The peak responds more than the average.',
      `The average spreads the change across eight readings. The peak keeps the full ${x}. Repeat at each location to keep the picture’s layout.`,
    ],
    quiz: [
      'At one pixel, seven maps read 2 and one reads 6. What two numbers summarize that location?',
      ['2.5 and 6', '2 and 8', '20 and 6'],
      0,
      'The eight numbers add to 20. Divide by 8 for the average of 2.5. The largest reading is 6.',
    ],
  },
  'segmentation-training': {
    intuition: 'A good outline needs to cover the real part and leave the background alone.',
    question: 'Can all 40 marks be right and still miss part of the shape?',
    setup:
      'The part fills 50 pixels. The model marks 40. Slide more of those marks onto the part and watch the two kinds of mistake.',
    control: 'Marks shared with the true shape',
    range: [0, 40, 1, 30],
    stops: [
      [0, 'No overlap'],
      [30, '30 shared'],
      [40, '40 shared'],
    ],
    labels: ['Missed part pixels', 'Extra background marks'],
    values: (x) => [50 - x, 40 - x],
    explain: (x, a, b) => [
      `Dice overlap score is ${+((2 * x) / 90).toFixed(3)} out of 1.`,
      x === 40
        ? 'Every mark lands inside the part, but ten pixels still need a mark. A perfect match needs both counts to reach zero.'
        : `Of the 50 true pixels, ${a} are missing. Of the 40 marks, ${b} are extra. Dice counts ${x} shared pixels twice, then divides by 50 + 40.`,
    ],
    quiz: [
      'All 40 predicted pixels are inside a 50-pixel part. What mistake remains?',
      ['10 extra marks', 'No mistakes', '10 missing marks'],
      2,
      'Forty shared pixels leave 50 − 40 = 10 uncovered. Even with no extra marks, the shapes differ.',
    ],
  },
  recommender: {
    intuition:
      'A generous reviewer and a strict one can love the same movie by exactly the same amount above their usual score.',
    question: 'Do these viewers like the same films?',
    setup:
      'Viewer A gave the two films 5 and 3 stars. Viewer B gave 4 and 2. Pick a film and subtract each viewer’s usual rating, 4 for A and 3 for B.',
    control: 'Film number',
    range: [1, 2, 1, 1],
    stops: [
      [1, 'First film'],
      [2, 'Second film'],
    ],
    labels: ['A compared with 4 stars', 'B compared with 3 stars'],
    values: (x) => (x === 1 ? [1, 1] : [-1, -1]),
    explain: (x) => [
      x === 1
        ? 'Both give one star above their usual rating.'
        : 'Both give one star below their usual rating.',
      x === 1
        ? 'A gives 5 instead of 4. B gives 4 instead of 3. Both reactions point up.'
        : 'A gives 3 instead of 4. B gives 2 instead of 3. They agree again, even though their star counts differ.',
    ],
    quiz: [
      'A usually gives 4 stars and B usually gives 3. They rate one film 5 and 4. What do their ratings have in common?',
      [
        'A liked it one star more relative to usual',
        'Both went one star above usual',
        'B went one star below usual',
      ],
      1,
      'Compare each rating with that viewer’s average. Both 5 − 4 and 4 − 3 equal 1.',
    ],
  },
  'neighbor-scores': {
    intuition: 'Imagine giving the friend who shares your taste a louder voice in the recommendation.',
    question: 'Which friend moves your prediction more?',
    setup:
      'You usually give 3 stars. Friend A gave this film one star above their own average. Friend B gave it one below. Give A a share of the vote and B gets the rest.',
    control: 'Share given to friend A (%)',
    range: [0, 100, 5, 80],
    stops: [
      [20, 'Favor B'],
      [50, 'Equal shares'],
      [80, 'Favor A'],
    ],
    labels: ['Your usual stars', 'Predicted stars'],
    values: (x) => [3, 3 + (2 * x - 100) / 100],
    explain: (x, a, b) => [
      a === b
        ? 'The opposite opinions cancel.'
        : b > a
          ? 'A lifts your prediction.'
          : 'B lowers your prediction.',
      `Start at 3. Add ${x / 100} for A and subtract ${(100 - x) / 100} for B. That gives ${rounded(b)} stars.`,
    ],
    quiz: [
      'Give both friends half the vote. One goes up a star and the other goes down a star. What is your predicted rating?',
      ['3 stars', '3.5 stars', '2 stars'],
      0,
      'The two changes are +0.5 and −0.5. They cancel, leaving your usual 3 stars.',
    ],
  },
  ranking: {
    intuition: 'A recommendation only helps if the viewer scrolls far enough to find it.',
    question: 'Can the viewer see film C?',
    setup:
      'Move the favorite, film C, through the same three suggestions. Compare a screen with two slots and a screen with three. A visible film earns 1 divided by its place.',
    control: 'Place of film C',
    range: [1, 3, 1, 2],
    stops: [
      [1, 'First'],
      [2, 'Second'],
      [3, 'Third'],
    ],
    labels: ['Credit with two slots', 'Credit with three slots'],
    values: (x) => [x <= 2 ? 1 / x : 0, 1 / x],
    explain: (x) => [
      x === 3 ? 'Only the three-slot screen shows film C.' : 'Both screens show film C.',
      [
        'First place earns a full point. No other film comes before the favorite.',
        'Second place earns half a point on both screens. One film comes first.',
        'A third-place film earns one third on the longer screen. It earns zero when the list stops at two.',
      ][x - 1],
    ],
    quiz: [
      'Film C appears third. What credit does it earn if the viewer only sees two suggestions?',
      ['One third', 'One half', 'Zero'],
      2,
      'Third place earns one third only when that slot is visible. A two-slot screen leaves the favorite out.',
    ],
  },
  'anomaly-detection': {
    intuition:
      'A warm motor usually shakes more. What would you make of a warm motor that suddenly runs quietly?',
    question: 'Which score notices the quiet motor?',
    setup:
      'Heat is one typical step above normal. Vibration usually follows heat. Move vibration from one step below normal to one above. A larger distance means a more unusual reading.',
    control: 'Vibration in typical steps from normal',
    range: [-1, 1, 0.1, -1],
    stops: [
      [-1, 'Quiet'],
      [0, 'Usual vibration'],
      [1, 'Shaking more'],
    ],
    labels: ['Ignore the link', 'Use the healthy pattern'],
    values: (x) => [Math.hypot(1, x), Math.hypot((1 + x) / Math.sqrt(3.8), (1 - x) / Math.sqrt(0.2))],
    explain: (x) => [
      x === -1
        ? 'The warm, quiet pair stands out.'
        : x === 1
          ? 'Both readings rise together, as expected.'
          : 'The motor is warm. How closely does vibration follow?',
      'Compare Quiet with Shaking more. The first score sees a step either way. The second uses the usual link between the sensors, so disagreement matters more.',
    ],
    quiz: [
      'Heat stays one step high. Which reading is less typical for a healthy motor whose sensors usually rise together?',
      ['Vibration one step high', 'Vibration one step low', 'Both are equally typical'],
      1,
      'One step in either direction looks the same to the first score. The healthy pattern tells us that warmer and quieter together are unusual.',
    ],
  },
  mahalanobis: {
    intuition: 'A step across a narrow trail takes you off the path faster than a step along it.',
    question: 'When do opposite readings look surprising?',
    setup:
      'Compare a motor with both readings one step high and a motor with one high and one low. Change how closely healthy sensors move together. Zero means no linear link.',
    control: 'Usual correlation between sensors',
    range: [0, 0.95, 0.05, 0.9],
    stops: [
      [0, 'No link'],
      [0.5, 'Moderate link'],
      [0.9, 'Strong link'],
    ],
    labels: ['Distance when both rise', 'Distance when they disagree'],
    values: (x) => [Math.sqrt(2 / (1 + x)), Math.sqrt(2 / (1 - x))],
    explain: (x, a, b) => [
      x === 0
        ? 'Both pairs are equally far from normal.'
        : `Disagreement scores ${rounded(b)} versus ${rounded(a)} for a shared rise.`,
      x === 0
        ? 'The healthy readings spread equally in these two directions. Try a strong link.'
        : 'When healthy readings rise together, their cloud gets narrower across the trail. The same step across it now covers more of its usual widths.',
    ],
    quiz: [
      'Why does the same disagreement look more unusual as the healthy link grows stronger?',
      [
        'Healthy readings disagree less often',
        'The sensors have moved farther apart in raw units',
        'Every change now looks more unusual',
      ],
      0,
      'The two readings stayed fixed. The healthy band narrowed in the direction where the readings move apart.',
    ],
  },
  'alert-policy': {
    intuition: 'Every alarm has a cost, but staying quiet can also be expensive.',
    question: 'When should we accept more false alarms?',
    setup:
      'A low cutoff gives 12 false alarms and one missed fault. The middle cutoff gives four false alarms and two misses. A false alarm costs $5. Change the price of one miss.',
    control: 'Cost per missed fault ($)',
    range: [10, 60, 5, 30],
    stops: [
      [30, '$30 per miss'],
      [40, '$40 per miss'],
      [60, '$60 per miss'],
    ],
    labels: ['Low cutoff cost', 'Middle cutoff cost'],
    values: (x) => [60 + x, 20 + 2 * x],
    unit: '$',
    explain: (x, a, b) => [
      a === b
        ? 'Low and middle cost the same.'
        : a < b
          ? 'The low cutoff costs less.'
          : x === 10
            ? 'Middle and high tie for the lowest cost.'
            : 'The middle cutoff costs less.',
      `The low cutoff spends $40 more on false alarms to avoid one $${x} miss. The high cutoff misses four faults and has no false alarms, so it costs $${4 * x}.`,
    ],
    quiz: [
      'A miss costs $60. Is it worth paying for eight extra false alarms at $5 each to avoid one miss?',
      ['No, eight always cost more than one', 'They cost the same', 'Yes, the low cutoff saves $20'],
      2,
      'The extra alarms cost $40 and prevent a $60 miss. Pick the rule on the comparison data before you check it on new readings.',
    ],
  },
}
