import type { GuidedPractice } from './guidedPractice'
import { language } from './math.ts'

const show = (value: number) => String(+value.toFixed(3))
const share = (lead: number) => 1 / (1 + Math.exp(-lead))
const percentages = (lead: number): [number, number] => {
  const first = 100 * share(lead)
  return [first, 100 - first]
}

const sound = [0, 0.1, 0.2, 0.6, 0.3, 0]
const stored = 0.85 * 0.8 + 0.25 * 0.4
const rush = Math.tanh(1)
// Trace the first temperature coordinate in the opening's “fire” example.
const fire = language(false, 1, true, 1, 5)
const felt = fire.vectors[5][2]
const message = fire.joined[2]

export const networkLessons: Record<string, GuidedPractice> = {
  'neural-networks': {
    intuition: 'A fruit sorter can use redness as a clue. How much should that clue count?',
    question: 'How red must the apple be for the signal to get through?',
    setup:
      'Keep the same neuron. It doubles the redness and subtracts 0.5. Try a paler apple and watch what gets through.',
    control: 'Redness',
    range: [0, 1, 0.05, 0.8],
    stops: [
      [0.2, 'Pale'],
      [0.25, 'At the cutoff'],
      [0.8, 'Original apple'],
    ],
    labels: ['Before the gate', 'Signal passed on'],
    values: (x) => [2 * x - 0.5, Math.max(0, 2 * x - 0.5)],
    explain: (x, a, b) => [
      a < 0
        ? 'The gate blocks the negative number.'
        : a === 0
          ? 'The signal is exactly zero.'
          : 'The whole positive signal gets through.',
      'Twice ' +
        show(x) +
        ' minus 0.5 gives ' +
        show(a) +
        '. The gate, called ReLU, keeps the larger of that number and zero. It sends ' +
        show(b) +
        ' onward.',
    ],
    quiz: [
      'The sorter sees a paler apple. What can change without retraining?',
      ['The multiplier of 2', 'The signal passed on', 'The rule for blocking negative numbers'],
      1,
      'The same rule processes a different reading. The multiplier and the gate stay fixed, but their output can change.',
    ],
  },
  activations: {
    intuition: 'Imagine a ramp with a flat approach. Moving along the flat part never lifts you.',
    question: 'Which changes reach the other side of ReLU?',
    setup: 'Move the input from −3 toward −1. Then cross zero. Watch when the output starts moving.',
    control: 'Input',
    range: [-3, 3, 0.1, -3],
    stops: [
      [-3, 'Start at −3'],
      [-1, 'Still negative'],
      [1, 'Above zero'],
    ],
    labels: ['Input', 'Output'],
    values: (x) => [x, Math.max(0, x)],
    explain: (x) => [
      x < 0
        ? 'The output stays at zero.'
        : x === 0
          ? 'This is where the ramp bends.'
          : 'The output follows the input.',
      x < 0
        ? 'Both −3 and −1 get replaced by zero. A small move here makes no difference to the output.'
        : x === 0
          ? 'Move left and the output stays flat. Move right and it starts rising.'
          : 'A positive input passes through unchanged. An increase of 1 in this region raises the output by 1.',
    ],
    quiz: [
      'The input goes from −2 to −1. What happens to the output?',
      ['It rises by 1', 'It falls by 1', 'It stays at zero'],
      2,
      'Both inputs land on the flat part. The output changes by zero, so the slope there is zero.',
    ],
  },
  backpropagation: {
    intuition:
      'When a guess is too high, follow the calculation backward to see which change would lower it.',
    question: 'How far should the weight move?',
    setup:
      'A weight of 3 gives a guess of 6. We wanted 4. Working backward gave a slope of +4. Try different step sizes from that same starting point.',
    control: 'Learning rate',
    range: [0, 0.5, 0.05, 0.1],
    stops: [
      [0, 'No move'],
      [0.1, 'Original step'],
      [0.25, 'Larger step'],
    ],
    labels: ['Starting weight', 'Updated weight'],
    values: (rate) => [3, 3 - 4 * rate],
    explain: (rate, _, weight) => [
      rate === 0
        ? 'The guess stays at 6.'
        : Math.abs(weight - 2) < 1e-9
          ? 'The new guess is exactly 4.'
          : weight > 2
            ? 'The guess is still too high.'
            : 'The step went past the target.',
      'Subtract ' +
        show(rate) +
        ' × 4 = ' +
        show(rate * 4) +
        ' from the weight. Double the new weight of ' +
        show(weight) +
        ' to get the new guess of ' +
        show(2 * weight) +
        '.',
    ],
    quiz: [
      'The slope is +4 and the learning rate is 0.1. What happens to the weight of 3?',
      ['It falls by 0.4 to 2.6', 'It falls by 4 to −1', 'It rises by 0.4 to 3.4'],
      0,
      'Backpropagation gave the slope, 4. The learning rate turns it into a step of 0.4. Subtracting that step lowers the guess from 6 to 5.2.',
    ],
  },
  optimizers: {
    intuition:
      'If the last two readings pointed one way, how much should one opposite reading change your mind?',
    question: 'Can one negative slope reverse the average?',
    setup:
      'Two slopes of +4 left a running average of +0.76. Change only the third slope. Look for the moment the average turns negative.',
    control: 'Third slope',
    range: [-10, 4, 0.1, -1],
    stops: [
      [4, 'Another +4'],
      [-1, 'A small reversal'],
      [-10, 'A large reversal'],
    ],
    labels: ['Latest slope', 'Running average'],
    values: (slope) => [slope, 0.9 * 0.76 + 0.1 * slope],
    explain: (slope, _, average) => [
      average < 0
        ? 'The new slope reverses the average.'
        : slope < 0
          ? 'The slope is negative. The average is still positive.'
          : slope === 0
            ? 'A zero slope leaves part of the old average.'
            : 'The two signals agree on direction.',
      'Keeping 90% of 0.76 leaves 0.684. The new slope contributes ' +
        show(slope * 0.1) +
        '. Together they give ' +
        show(average) +
        '.',
    ],
    quiz: [
      'The third slope is −1. Why does the running average stay positive?',
      [
        'Negative slopes are ignored',
        'Only the latest slope counts',
        'The retained +0.684 outweighs the new −0.1',
      ],
      2,
      'The average still carries the earlier slopes. Adding −0.1 to +0.684 leaves +0.584, so the next update continues in the same direction.',
    ],
  },
  convolution: {
    intuition: 'An edge is a sudden change in brightness. A bright patch can still be perfectly flat.',
    question: 'What changes if we flip an edge?',
    setup:
      'Zoom in on a vertical edge like the one on the wing. Give each of the three rows the same brightness difference. Switch the bright side.',
    control: 'Right minus left in each row',
    range: [-4, 4, 1, 1],
    stops: [
      [1, 'Right brighter'],
      [0, 'Even light'],
      [-1, 'Left brighter'],
    ],
    labels: ['Filter response', 'Edge strength'],
    values: (x) => [3 * x, Math.abs(3 * x)],
    explain: (x, a, b) => [
      x === 0
        ? 'Both sides match. There is no peak.'
        : x > 0
          ? 'A positive response means the right side is brighter.'
          : 'A negative response means the left side is brighter.',
      'Add the three differences to get ' +
        show(a) +
        '. The map uses the size of that number, ' +
        show(b) +
        ', so flipping the edge leaves its height unchanged.',
    ],
    quiz: [
      'The three rows each give −1. What will the blue edge map show?',
      ['A peak of height 3', 'No peak at all', 'A peak of height 1'],
      0,
      'The filter adds the rows to get −3. Its sign tells us which side is brighter. The height shows the strength, which is 3.',
    ],
  },
  'word-vectors': {
    intuition:
      'A book about waves could be a good match for “ocean” even if that word never appears in the title.',
    question: 'When does the book about waves win?',
    setup:
      'Keep the other book’s score at 1. Move the waves book’s score along the “ocean” arrow. Watch how the two books split the chance of being picked.',
    control: 'Score for the waves book',
    range: [-2, 5, 0.1, 2],
    stops: [
      [0, 'Behind'],
      [1, 'Tie'],
      [2, 'Ahead'],
    ],
    labels: ['Waves book', 'Other book'],
    unit: '%',
    values: (score) => percentages(score - 1),
    explain: (score, a) => [
      score === 1
        ? 'An equal score gives each book half.'
        : score > 1
          ? 'The waves book is more likely.'
          : 'The other book is more likely.',
      'Only the part of the arrow pointing along “ocean” counts toward this score. At ' +
        show(score) +
        ', the waves book gets about ' +
        show(a) +
        '% of the chance.',
    ],
    quiz: [
      'Both books score 1. What would make the waves book more likely to win?',
      [
        'Raise both scores by 1',
        'Raise only the waves book’s score',
        'Lower only the waves book’s score',
      ],
      1,
      'The model compares the two scores. Raising both equally keeps the tie. Giving the waves book a lead raises its chance above half.',
    ],
  },
  recurrent: {
    intuition: 'Two shops can be equally quiet now, even if only one had a rush an hour ago.',
    question: 'How much of the first rush reaches hour two?',
    setup:
      'Hour one brings a rush of 1. Hour two brings nothing new. Change the weight on the previous hour’s memory.',
    control: 'Weight on the previous memory',
    range: [0, 1, 0.05, 0.8],
    stops: [
      [0, 'Forget it'],
      [0.8, 'Original weight'],
      [1, 'Use all of it'],
    ],
    labels: ['Hour 1 memory', 'Hour 2 memory'],
    values: (x) => [rush, Math.tanh(x * rush)],
    explain: (x, a, b) => [
      x === 0
        ? 'No trace of the rush reaches hour two.'
        : 'The second hour still carries part of the rush.',
      'The network takes ' +
        show(x) +
        ' times the first memory, about ' +
        show(x * a) +
        '. Its smoothing curve, tanh, squeezes that to ' +
        show(b) +
        ' and keeps the result between −1 and 1.',
    ],
    quiz: [
      'Hour two is quiet. What happens if the previous memory has a weight of zero?',
      [
        'The second memory is zero',
        'The first memory passes through intact',
        'The network counts a second rush',
      ],
      0,
      'With no carryover and no new rush, the network receives zero. Its curve maps zero to zero.',
    ],
  },
  lstm: {
    intuition:
      'You can remember a holiday without mentioning it every day. A model can also store more than it shows.',
    question: 'Can you hide a memory without erasing it?',
    setup:
      'The model kept 0.68 and wrote 0.10 more. Freeze that memory at 0.78. Close the output gate, then reopen it.',
    control: 'Output gate',
    range: [0, 1, 0.05, 0.75],
    stops: [
      [0, 'Closed'],
      [0.75, 'Original opening'],
      [1, 'Fully open'],
    ],
    labels: ['Stored memory', 'Visible output'],
    values: (x) => [stored, x * Math.tanh(stored)],
    explain: (x, _, b) => [
      x === 0
        ? 'The output is zero. The memory is still there.'
        : x === 1
          ? 'The full signal is visible.'
          : 'Only part of the signal is visible.',
      x === 0
        ? 'The gate controls what the next layer sees. Open it again and the signal comes back without writing a new memory.'
        : 'A curve called tanh turns 0.78 into a signal of about 0.653. The gate shows ' +
          show(100 * x) +
          '% of that signal, about ' +
          show(b) +
          '. The stored number stays at 0.78.',
    ],
    quiz: [
      'The output gate closes, then opens again. No memory is added or removed. What returns?',
      [
        'Nothing, because a closed gate erases the memory',
        'A signal from the same stored 0.78',
        'A new memory of 1',
      ],
      1,
      'Closing the output gate hides the signal. The forget and input gates control what stays stored. Neither changed the stored value here.',
    ],
  },
  'audio-convolution': {
    intuition: 'A drum’s onset is a change over time. Compare two moments to find where the hit starts.',
    question: 'Which window has the sharpest rise?',
    setup:
      'Slide the same three-sample window one place at a time. Compare its last reading with its first. The middle reading has a weight of zero.',
    control: 'Window number',
    range: [1, 4, 1, 1],
    stops: [
      [1, 'Window 1'],
      [2, 'Window 2'],
      [4, 'Window 4'],
    ],
    labels: ['First reading', 'Last reading'],
    values: (window) => [sound[window - 1], sound[window + 1]],
    explain: (window, a, b) => [
      window === 2
        ? 'This window has the sharpest rise.'
        : b < a
          ? 'The sound is falling across this window.'
          : 'The sound is rising across this window.',
      'Last minus first gives ' +
        show(b) +
        ' − ' +
        show(a) +
        ' = ' +
        show(b - a) +
        '. ' +
        (window === 4
          ? 'We have reached the end of the six readings.'
          : 'A larger positive difference means a steeper rise.'),
    ],
    quiz: [
      'A window contains 0.6, 0.3 and 0. What does the filter report?',
      ['+0.6, a rise', '0.3, the middle reading', '−0.6, a fall'],
      2,
      'The last sample is 0 and the first is 0.6. The filter subtracts the first from the last, so it reports −0.6.',
    ],
  },
  autoencoders: {
    intuition:
      'If two sensors share one storage slot, can their average tell you how far apart they were?',
    question: 'Can one saved number rebuild both readings?',
    setup:
      'Leave the first sensor at 4. Change the second reading. The decoder copies their average into both slots.',
    control: 'Second sensor',
    range: [0, 10, 0.5, 6],
    stops: [
      [4, 'Equal readings'],
      [6, 'Original pair'],
      [10, 'Far apart'],
    ],
    labels: ['Average copied twice', 'Mean squared error'],
    values: (x) => [(4 + x) / 2, ((4 - x) / 2) ** 2],
    explain: (x, copy, error) => [
      x === 4
        ? 'The copies match both readings.'
        : 'Both copies miss by ' + show(Math.abs(copy - 4)) + '.',
      'The two copies are ' +
        show(copy) +
        ' and ' +
        show(copy) +
        '. Square each miss and average the squares to get ' +
        show(error) +
        '. The copy preserves the shared level but loses the gap.',
    ],
    quiz: [
      'The two readings are 4 and 6. The saved number is 5. What is missing from that number?',
      ['How far apart the readings were', 'Their average', 'The number to copy into both slots'],
      0,
      'The pairs (4, 6) and (5, 5) both average to 5. The decoder cannot recover the original gap from the average alone.',
    ],
  },
  variational: {
    intuition:
      'Imagine playing a slightly different version of one note each time, without changing the instrument.',
    question: 'Can the same curve produce a different sound?',
    setup:
      'Keep the center at 1 and the spread at 0.5. Pick a draw to the left or right of the center and watch the loudness change.',
    control: 'Draw in units of spread',
    range: [-2, 2, 0.1, 1],
    stops: [
      [-1, 'Left'],
      [0, 'Center'],
      [1, 'Right'],
    ],
    labels: ['Sampled code', 'Loudness'],
    values: (x) => [1 + 0.5 * x, 0.5 * (1 + 0.5 * x)],
    explain: (x, a, b) => [
      x < 0
        ? 'A draw on the left makes the note quieter.'
        : x > 0
          ? 'A draw on the right makes the note louder.'
          : 'This draw lands at the center.',
      'The code starts at 1 and shifts by ' +
        show(0.5 * x) +
        ' to ' +
        show(a) +
        '. The decoder halves that to ' +
        show(b) +
        '. The curve itself has not moved.',
    ],
    quiz: [
      'You draw a second point from the same curve. What must stay fixed?',
      ['The sampled code', 'The loudness of the note', 'The center and spread of the curve'],
      2,
      'Only the chosen point changes. A penalty that compares the entire curve with a reference curve also stays fixed.',
    ],
  },
  diffusion: {
    intuition: 'If you added the noise yourself, you know exactly how close the model’s guess was.',
    question: 'Can you restore the lit window?',
    setup:
      'The original brightness was 0.8. The noisy pixel is 0.94. Change how much noise the model thinks was added until the two brightness readings match.',
    control: 'Noise estimate',
    range: [0.3, 0.9, 0.05, 0.3],
    stops: [
      [0.3, 'Guess 0.3'],
      [0.5, 'Guess 0.5'],
      [0.7, 'Guess 0.7'],
    ],
    labels: ['Original brightness', 'Restored brightness'],
    values: (x) => [0.8, (0.94 - 0.6 * x) / 0.8],
    explain: (x, _, b) => [
      x === 0.5
        ? 'The original brightness is back.'
        : x < 0.5
          ? 'The window is too bright. Some noise remains.'
          : 'The window is too dark. You removed too much.',
      'The noise entered at 60% strength, so subtract ' +
        show(0.6 * x) +
        ' from 0.94. The picture entered at 80% strength, so divide what remains by 0.8 to get ' +
        show(b) +
        '.',
    ],
    quiz: [
      'The true noise was 0.5. You guessed 0.7. What happens to the window?',
      ['It gets brighter', 'It gets darker', 'It returns exactly to 0.8'],
      1,
      'You subtract more than was added. The restored brightness falls to 0.65, below the original 0.8.',
    ],
  },
  'graph-networks': {
    intuition:
      'A station can learn something about the next rush by checking the two stations directly connected to it.',
    question: 'How much of B’s change reaches A?',
    setup:
      'A starts at 2 and C stays at 4. B and C both send readings to A. Raise B from 6 to 10 and compare the two results.',
    control: 'Station B reading',
    range: [0, 10, 0.5, 6],
    stops: [
      [2, 'B at 2'],
      [6, 'B at 6'],
      [10, 'B at 10'],
    ],
    labels: ['Average of B and C', 'New reading at A'],
    values: (x) => [(x + 4) / 2, (2 + (x + 4) / 2) / 2],
    explain: (x, a, b) => [
      'A combines its own 2 with the neighbors’ ' + show(a) + ' to get ' + show(b) + '.',
      'B shares the first average with C. That average then shares the next one with A. So every extra 4 at B adds only 1 at A.',
    ],
    quiz: [
      'B goes from 6 to 10. C stays at 4 and A starts at 2. How does A’s result change?',
      ['It goes from 3.5 to 4.5', 'It goes from 3.5 to 7.5', 'It stays at 3.5'],
      0,
      'The neighbors’ average rises from 5 to 7. A gives that average half the weight, so A’s result rises by 1.',
    ],
  },
  contrastive: {
    intuition:
      'Keep A as the reference. Watch how B (“go”) and C (“stop”) share the vote as you change the temperature.',
    question: 'Can the model sound more certain without learning anything new?',
    setup:
      'The arrows are fixed. B still scores 0.8 and C scores 0.2. Try High, then Low. Watch the gap between the bars and the share of the circle that goes to “go”.',
    control: 'Temperature',
    range: [0.2, 2, 0.1, 0.5],
    stops: [
      [2, 'High'],
      [0.5, 'Original'],
      [0.2, 'Low'],
    ],
    labels: ['Match with “go”', 'Match with “stop”'],
    unit: '%',
    values: (temperature) => percentages((0.8 - 0.2) / temperature),
    explain: (x, a) => [
      'B (“go”) gets about ' + show(a) + '% of the vote.',
      'The original lead is 0.8 − 0.2 = 0.6. Dividing by ' +
        show(x) +
        ' makes the gap ' +
        show(0.6 / x) +
        '. B still wins. Only its share changes.',
    ],
    quiz: [
      'The scores stay 0.8 and 0.2. What happens when you lower the temperature?',
      [
        '“Stop” becomes the better match',
        '“Go” gets a larger share',
        'The two recordings become equally likely',
      ],
      1,
      'Both scores are divided by the same positive temperature. Lowering it stretches the gap in favor of “go”.',
    ],
  },
  'policy-gradient': {
    intuition:
      'A reward feels different when you expected more. The robot also compares what happened with what it expected.',
    question: 'Will the robot turn left more often next time?',
    setup:
      'The robot starts with equal odds and turns left. It expects 1 point. Change the reward for that same turn and compare the new chances.',
    control: 'Points for turning left',
    range: [-3, 5, 0.5, 3],
    stops: [
      [0.5, 'Below expectation'],
      [1, 'As expected'],
      [3, 'Above expectation'],
    ],
    labels: ['Turn left', 'Turn right'],
    unit: '%',
    values: (reward) => percentages(0.2 * (reward - 1)),
    explain: (reward) => [
      reward === 1
        ? 'Both turns are still equally likely.'
        : reward < 1
          ? 'Left becomes less likely.'
          : 'Left becomes more likely.',
      'The result minus the expected point is ' +
        show(reward - 1) +
        '. ' +
        (reward === 1
          ? 'The turn met expectations, so the odds stay put.'
          : 'That difference, called the advantage, tells the robot which way to move its odds.'),
    ],
    quiz: [
      'The robot expected 1 point for the turn but earned 0.5. What happens to the chance of left?',
      [
        'It rises because the reward is positive',
        'It stays at half',
        'It falls because the reward was below expectations',
      ],
      2,
      'The reward is positive but falls short by half a point. In this example the update makes the chosen turn less likely.',
    ],
  },
  attention: {
    intuition:
      'To finish “We saw a fire and felt …”, some earlier words give you better clues than others.',
    question: 'How much of each clue reaches “felt”?',
    setup:
      'In this tiny example “fire” sends +1 and “and” sends −1. Keep the match score for “and” at zero. Change the score for “fire”. The two shares always add to 1.',
    control: 'Match score for “fire”',
    range: [-3, 3, 0.1, 2],
    stops: [
      [-2, 'Favor “and”'],
      [0, 'Equal'],
      [2, 'Favor “fire”'],
    ],
    labels: ['Share for “fire”', 'Share for “and”'],
    values: (x) => [share(x), 1 - share(x)],
    explain: (x, a, b) => [
      x === 0 ? 'The opposite messages cancel.' : 'The mixed message is about ' + show(a - b) + '.',
      'Multiply each share by its message. Here that gives ' +
        show(a) +
        ' × (+1) plus ' +
        show(b) +
        ' × (−1). The match score sets the share. The value supplies the message.',
    ],
    quiz: [
      '“Fire” sends +1 and “and” sends −1. If both receive half the attention, what reaches “felt”?',
      ['Zero', 'One half', 'One'],
      0,
      'Half of +1 and half of −1 add to zero. Both words received attention even though their messages canceled.',
    ],
  },
  'attention-in-context': {
    intuition:
      'Read “The ice hit the cup. It …” and pause. The next word can change what you think “it” means.',
    question: 'Which noun does “it” point to?',
    setup:
      'Read the whole sentence, including “melted”. The toy model gives “cup” a match score of 1. Change the score for “ice” to see how strongly the clue must favor it.',
    control: 'Match score for “ice”',
    range: [-1, 4, 0.1, 3],
    stops: [
      [-1, 'Favor cup'],
      [1, 'No preference'],
      [3, 'Favor ice'],
    ],
    labels: ['Attention to ice', 'Attention to cup'],
    unit: '%',
    values: (score) => percentages(score - 1),
    explain: (x, a) => [
      x === 1
        ? 'Both nouns get equal attention.'
        : x > 1
          ? 'The clue favors ice.'
          : 'These scores favor the cup.',
      'Ice gets about ' +
        show(a) +
        '% of the attention here. We can use “melted” because we are reading a complete sentence. If we were predicting that word, it would still be hidden.',
    ],
    quiz: [
      'If we have only read “The ice hit the cup. It”, can we use “melted” to predict the next word?',
      [
        'Yes, because ice can melt',
        'No, that would reveal the answer',
        'Yes, if the ice score exceeds 1',
      ],
      1,
      'A complete sentence lets us look both ways. A next-word predictor can only use words that have already appeared.',
    ],
  },
  transformers: {
    intuition:
      'A word can pick up a clue from another word and still carry its own original information forward.',
    question: 'What survives if the new message disappears?',
    setup:
      'Use the “fire” sentence. Follow one number in the row for “felt”. The shortcut carries 0.75 forward. Turn down the new message and watch the sum.',
    control: 'Fraction of the new message kept',
    range: [0, 1, 0.05, 1],
    stops: [
      [1, 'All'],
      [0.5, 'Half'],
      [0, 'None'],
    ],
    labels: ['Original “felt” number', 'After adding the message'],
    values: (fraction) => [felt, felt + fraction * message],
    explain: (x, a, b) => [
      x === 0
        ? 'The original number survives unchanged.'
        : 'The message adds about ' + show(x * message) + '.',
      'The shortcut adds the new message to the original number. Here ' +
        show(a) +
        ' + ' +
        show(x * message) +
        ' = ' +
        show(b) +
        '. This direct route is called a residual connection.',
    ],
    quiz: [
      'The new message is zero. The original “felt” number is 0.75. What leaves the addition step?',
      ['0', '1', '0.75'],
      2,
      'The shortcut carries the original number around the message calculation. Adding zero leaves 0.75 intact.',
    ],
  },
  retrieval: {
    intuition:
      'A search result can repeat the word “return” without telling you whether you may return an opened book.',
    question: 'Can we answer the customer yet?',
    setup:
      'The customer asks about an opened book. We need the return deadline and the condition of the book. Read one more result at a time.',
    control: 'Passages read',
    range: [1, 3, 1, 1],
    stops: [
      [1, 'Policy'],
      [2, 'Add promotion'],
      [3, 'Add exception'],
    ],
    labels: ['Passages read', 'Useful facts found'],
    values: (count) => [count, count === 3 ? 2 : 1],
    explain: (count) => [
      count === 3
        ? 'No. This store accepts sealed books only.'
        : count === 1
          ? 'We have the deadline but no rule about opened books.'
          : 'Two passages still give only one useful fact.',
      count === 1
        ? 'The policy says 30 days. We still need to check for exceptions.'
        : count === 2
          ? '“Return for deals!” is a promotion. It matches a word in the question but adds no rule.'
          : 'The third passage supplies the missing condition. Even within 30 days, an opened book fails that condition.',
    ],
    quiz: [
      'Why could the assistant give a wrong answer after reading the first two passages?',
      [
        'The search missed the sealed-only condition',
        'The store has no deadline',
        'The promotion cancels the policy',
      ],
      0,
      'The deadline alone is insufficient. The search needs the exception before the assistant can justify a refusal.',
    ],
  },
}
