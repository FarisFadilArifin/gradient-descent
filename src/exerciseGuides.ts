// Each exercise changes one input. The explanation receives the same two
// values the learner sees, including intermediate positions on the slider.
import { fmt } from './experiments.ts'
type Observation = (input: number, first: number, second: number) => [string, string]
function guide(
  question: string,
  setup: string,
  first: string,
  second: string,
  observe: Observation,
  unit = '',
) {
  return { question, setup, labels: [first, second], observe, unit }
}
export type ExerciseGuide = ReturnType<typeof guide>
const whole = (v: number) => v.toLocaleString('en-US', { maximumFractionDigits: 2 })
const lower = (a: number, b: number, left: string, right: string, tie: string) =>
  Math.abs(a - b) < 1e-9 ? tie : a < b ? left : right

export const exerciseGuides: Record<string, ExerciseGuide> = {
  'first-lab': guide(
    'What if a confident guess is wrong?',
    'The model guesses teal. Raise its confidence to 99% and compare the penalties for the two possible answers.',
    'If the dot is teal',
    'If the dot is blue',
    (x, a, b) => [
      x === 50
        ? 'Both answers cost the same.'
        : x > 50
          ? 'A blue dot costs more.'
          : 'A teal dot costs more.',
      `The model gave blue a ${100 - x}% chance. The less likely the true color seemed, the larger the penalty.`,
    ],
  ),
  framing: guide(
    'Can the shop make 2,400 sales?',
    'Of 10,000 visitors, only some reach checkout. Six in ten who get there buy something. Send more visitors to checkout.',
    'Sales',
    'Goal',
    (_, a, b) => [
      a === b
        ? 'You reached the goal.'
        : whole(Math.abs(a - b)) + (a < b ? ' sales to go.' : ' sales above the goal.'),
      'Each extra 1% brings 100 people to checkout. At the same success rate, that adds 60 sales.',
    ],
  ),
  python: guide(
    'Did another sale happen?',
    'You have two receipts for $12 and $8. Send the $12 receipt again with the same order ID.',
    'Add every message',
    'Count each ID once',
    (x, a, b) => [
      x
        ? `Counting every message adds $${a - b} in fake sales.`
        : 'Both totals match before any retries.',
      'A repeated ID tells the program it has already counted that order.',
    ],
    '$',
  ),
  sql: guide(
    'How can one $30 order turn into $90?',
    'Each item gets a row with the full order price. Add more items to the same order.',
    'Sum all rows',
    'Count the order once',
    (x, a) => [
      x === 1 ? 'One row gives the right total.' : `The same $30 appears ${x} times.`,
      `Adding the rows gives $${a}. Group them by order ID and count the payment once.`,
    ],
    '$',
  ),
  exploration: guide(
    'Can one late delivery change the usual time?',
    'The first three deliveries took 10, 12 and 14 minutes. Make the fourth one much later.',
    'Mean · average of all four',
    'Median · middle pair',
    (x, a) => [
      `The average is ${a} minutes. The middle stays at 13.`,
      'The average uses every minute of delay. The two middle times are still 12 and 14.',
    ],
    ' min',
  ),
  vectors: guide(
    'Can quality cover the cost?',
    'Each unit of quality earns two points. The item costs four points to serve. Raise the quality.',
    'Points earned',
    'After paying 4 points',
    (_, a, b) => [
      b === 0
        ? 'Exactly enough to break even.'
        : b > 0
          ? 'Quality covers the cost.'
          : 'The cost outweighs the benefit.',
      `${fmt(a)} earned − 4 spent = ${fmt(b)} points. A quality of 2 is the tipping point.`,
    ],
  ),
  calculus: guide(
    'Will a higher price always earn more?',
    'At $4, sales revenue is rising. Raise the price to $6 and compare sales revenue with a forecast that assumes the same rate of growth.',
    'Actual revenue',
    'Forecast using the slope at $4',
    (x, a, b) => [
      x === 4 ? 'The forecast starts exactly on the curve.' : `The forecast is $${fmt(b - a)} too high.`,
      `At $${x} each, you sell ${fmt(10 - x)} units. Raising the price also loses buyers, so revenue peaks at $5.`,
    ],
    '$',
  ),
  pca: guide(
    'Which direction keeps the dots apart?',
    'Imagine dropping the two dots onto a ruler. Rotate the ruler until their marks land on top of each other.',
    'Spread kept',
    'Spread lost',
    (_, a) => [
      a < 1e-8
        ? 'The marks overlap.'
        : a > 7.999999
          ? 'All the spread survives.'
          : `The ruler keeps ${whole((a * 100) / 8)}% of the spread.`,
      'Only distance along the ruler survives. Turn it across the dots and their separation disappears.',
    ],
  ),
  'gradient-descent': guide(
    'Can a downhill step make the error bigger?',
    'Start at weight 2. Zero is the best weight. Take one step and check how far past zero you land.',
    'Error after the step',
    'Starting error',
    (x, a, b) => [
      lower(a, b, 'The step helped.', 'The step made the error worse.', 'The error stayed the same.'),
      `You land at ${fmt(2 - 4 * x)}. Crossing zero is fine as long as you end up closer to it than you started.`,
    ],
  ),
  bayes: guide(
    'Does an alarm mean a part is faulty?',
    'The scanner catches 95% of faults and flags 5% of good parts. Make faults more common without changing the scanner.',
    'Faulty among flagged parts',
    'Faulty among all parts',
    (x, a) => [
      `About ${whole(a)}% of alarms point to real faults.`,
      `In 10,000 parts, ${95 * x} faulty parts and ${5 * (100 - x)} good parts trigger alarms. Both count when you check an alarm.`,
    ],
    '%',
  ),
  sampling: guide(
    'How do you halve a poll’s typical error?',
    'Half the voters support a proposal. Compare a poll with another that gets four times as many independent replies.',
    'Typical error',
    'With 4 times as many replies',
    (x, a, b) => [
      `${x} → ${4 * x} replies cuts the error in half.`,
      'A larger poll averages out random differences. Error falls with the square root of the number of replies.',
    ],
    ' pts',
  ),
  hypotheses: guide(
    'Are two minutes saved convincing?',
    'A new route saves two minutes on average. Count how many typical errors fit into that gap. Try more trips.',
    'Gap in units of typical error',
    'Evidence cutoff',
    (_, a, b) => [
      a > b ? 'The gap clears the cutoff.' : 'The gap could still be ordinary variation.',
      'The saving stays at two minutes. More trips make the average more precise, so the same gap stands out.',
    ],
  ),
  experiments: guide(
    'Is the new checkout worth its cost?',
    'Sales rose from 10% to 12%. To pay off, the gain must exceed 1 percentage point. Increase the group size and watch the low estimate.',
    'High end of estimated gain',
    'Low end of estimated gain',
    (_, a, b) => [
      b > 1
        ? 'Even the low estimate covers the cost.'
        : 'A gain too small to pay off is still plausible.',
      'Both groups still differ by 2 points. More people narrow the range of plausible gains.',
    ],
    ' pts',
  ),
  causality: guide(
    'Did the coupon really help?',
    'Loyal shoppers buy more often. Give more coupons to loyal shoppers while everyone keeps their usual buying habits.',
    'Bought with a coupon',
    'Bought without a coupon',
    (_, a, b) => [
      a === b
        ? 'Both groups buy equally often.'
        : a > b
          ? 'The coupon looks helpful.'
          : 'The coupon looks harmful.',
      'Only the mix of shoppers changed. Compare similar shoppers before crediting the coupon.',
    ],
    '%',
  ),
  'linear-regression': guide(
    'Is $1,500 above or below the prediction?',
    'The model starts at $300 and adds $22 per square meter. Increase the apartment’s area while the listed rent stays fixed.',
    'Predicted rent',
    'Listed rent',
    (_, a, b) => [
      `The listing is $${whole(Math.abs(a - b))} ${a > b ? 'below' : 'above'} the prediction.`,
      'The difference between listed and predicted rent is the residual. Its sign flips when the prediction passes $1,500.',
    ],
    '$',
  ),
  'logistic-regression': guide(
    'Will the sorter accept this apple?',
    'The sorter needs at least a 70% chance of apple. Increase the raw score until it passes.',
    'Chance of apple',
    'Minimum required',
    (_, a, b) => [
      a >= b ? 'Accepted.' : 'Still below the cutoff.',
      'The sigmoid turns a raw score into a probability. The cutoff then turns that probability into a yes or no.',
    ],
    '%',
  ),
  trees: guide(
    'Can one question predict every cancellation?',
    'Four of ten people cancel. Move those cancellations between the four inactive and six active customers. A score of zero means no group is mixed.',
    'Mix after splitting',
    'Mix before splitting',
    (x, a) => [
      a === 0
        ? 'The split separates everyone perfectly.'
        : `${x} inactive and ${4 - x} active customers cancel.`,
      'A useful question puts customers with the same outcome together. A mixed group still needs another question.',
    ],
  ),
  'gradient-boosting': guide(
    'Why add another tree?',
    'The café needs 50 orders. Start at 30 and let each new tree fix part of the remaining mistake.',
    'Fix half each time',
    'Fix a tenth each time',
    (x, a, b) => [
      `Still short by ${fmt(50 - a)} versus ${fmt(50 - b)} orders.`,
      'The next tree works on what the previous trees missed. As the gap shrinks, so does each correction.',
    ],
  ),
  overfitting: guide(
    'Can a better fit make tomorrow worse?',
    'Yesterday the shop sold 50 lunches. Today it sold 20. Move the forecast toward yesterday’s number.',
    'Yesterday’s squared error',
    'Today’s squared error',
    (x) => [
      `Off by ${50 - x} yesterday and ${x - 20} today.`,
      'Matching an unusual rush can hurt on a normal day. Check the forecast on data the model never trained on.',
    ],
  ),
  regularization: guide(
    'Which penalty removes a feature?',
    'Both rules start with a weight of 3. Increase the penalty and watch for a weight of zero.',
    'L1 · subtract a fixed amount',
    'L2 · shrink by a factor',
    (x, a, b) => [
      a === 0
        ? 'L1 has switched the feature off.'
        : x === 0
          ? 'Both weights start at 3.'
          : 'Both weights are still active.',
      `L1 subtracts ${x} and stops at zero. L2 divides 3 by ${fmt(1 + x)}, so a little weight remains.`,
    ],
  ),
  'hyperparameter-search': guide(
    'Can a useless setting look impressive?',
    'Each setting has a 5% chance of looking good by luck alone. Increase the number of independent tries.',
    'At least one lucky result',
    'One try',
    (_, a) => [
      a > 50 ? 'A lucky win is now more likely than none.' : 'No lucky win is still more likely.',
      'Every extra try gives luck another chance. Use fresh data to check the winner.',
    ],
    '%',
  ),
  evaluation: guide(
    'Which model costs less?',
    'A misses 3 problems and B misses 1. B also raises 10 extra false alarms at $5 each. Change the cost of a missed problem.',
    'Model A · 8 false alarms',
    'Model B · 18 false alarms',
    (x, a, b) => [
      lower(a, b, 'A costs less.', 'B costs less.', 'The two models cost the same.'),
      `B saves $${2 * x} by avoiding two misses, but its extra alarms cost $50.`,
    ],
    '$',
  ),

  'neural-networks': guide(
    'Which box looks damaged?',
    'Two boxes have the same dent. One is wetter. Increase the dent size on both and watch when each reaches a 50% chance of damage.',
    'Drier box',
    'Wetter box',
    (_, a, b) => [
      a >= 50
        ? 'Both reach 50% or more.'
        : b >= 50
          ? 'Only the wetter box reaches 50%.'
          : 'Both are below 50%.',
      'The neuron combines dent size and moisture. A wet box needs a smaller dent to reach the same danger level.',
    ],
    '%',
  ),
  activations: guide(
    'Can two rising signals make a flat one?',
    'One signal starts rising at 2. Another starts at 5. Subtract the second from the first and increase demand past 5.',
    'First signal',
    'First minus second',
    (x) => [
      x <= 2
        ? 'Neither signal has started.'
        : x < 5
          ? 'Only the first signal is rising.'
          : 'The difference stays at 3.',
      'Once both signals rise at the same speed, every extra point in the first is canceled by the second.',
    ],
  ),
  backpropagation: guide(
    'When do two examples balance?',
    'One example wants a weight of 2. The other wants 5. Move the weight until their slopes add to zero.',
    'Slope from example 1',
    'Slope from example 2',
    (_, a, b) => [
      Math.abs(a + b) < 1e-9
        ? 'The slopes cancel.'
        : `Combined slope of ${fmt(a + b)}. Move ${a + b > 0 ? 'left' : 'right'}.`,
      'The first slope changes four times as fast. The balance point sits closer to 2 than to 5.',
    ],
  ),
  optimizers: guide(
    'Does crossing zero slow learning?',
    'Both weights start at 1 and aim for zero. Add updates and compare the distances from the center.',
    'Small step · rate 0.1',
    'Large step · rate 0.4',
    (x, a, b) => [
      x === 0
        ? 'Both start together.'
        : a * b < 0
          ? 'Opposite sides, exactly the same distance.'
          : 'Both land in the same place.',
      'Each update keeps 60% of the previous distance. The larger step also crosses zero every time.',
    ],
  ),
  'word-vectors': guide(
    'Does a longer arrow mean a better match?',
    'Stretch a word vector without turning it. Watch which similarity score changes.',
    'Dot product',
    'Cosine similarity',
    (x) => [
      x === 1
        ? 'The unit arrow gives equal scores.'
        : `The dot product scales by ${x}. Cosine stays at 0.6.`,
      'The dot product counts length and direction. Cosine divides out length, leaving only the angle.',
    ],
  ),
  recurrent: guide(
    'How quickly does a rush fade?',
    'Start with a signal of 1. Each quiet hour keeps 80% of the previous signal. One model also squeezes it through a curve called tanh.',
    'Keep 80%',
    'Keep 80%, then apply tanh',
    (x) => [
      x ? 'The extra squeeze leaves a weaker signal.' : 'Both start with the same signal.',
      'The smaller result becomes the next hour’s input. Even one early squeeze can matter many hours later.',
    ],
  ),
  lstm: guide(
    'When is half the memory gone?',
    'Each tank shows how much of one memory is left. Both start full. Add no new memories. Try day 14, then day 69. Which tank crosses the halfway line first?',
    'Keep 95% each day',
    'Keep 99% each day',
    (x, a, b) => [
      x === 0
        ? 'Both start at 100%.'
        : x === 14
          ? 'Day 14 is the first day the blue tank falls below half.'
          : x === 69
            ? 'Day 69 is the first day the green tank falls below half.'
            : a >= 50
              ? 'Both still hold more than half.'
              : b >= 50
                ? 'Only the green tank still holds more than half.'
                : 'Both now hold less than half.',
      x < 2
        ? 'The forget gate sets how much stays. Blue keeps 95% of what’s left each day. After two days that’s 95% of 95%, or 90.25%.'
        : x === 69
          ? 'Keeping 99% instead of 95% buys 55 more days above half. That small difference matters because the gate acts again every day.'
          : `The blue tank kept 95% of yesterday’s ${whole(100 * 0.95 ** (x - 1))}%. Today that leaves ${whole(a)}% of the original memory.`,
    ],
    '%',
  ),
  'audio-convolution': guide(
    'How long can a filter hear the start of a beat?',
    'A drum sounds from 2 to 4 milliseconds. Compare the current sound with two different moments in the past. Move ahead by 1 ms.',
    'Now minus 1 ms ago',
    'Now minus 2 ms ago',
    (x, a, b) => [
      a === b
        ? a > 0
          ? 'Both filters hear the rise.'
          : a < 0
            ? 'Both detect the sound ending.'
            : 'Neither detects a change.'
        : b > 0
          ? 'Only the longer look back still hears the rise.'
          : 'Only the longer look back still detects the drop.',
      'A positive result means the sound grew louder. A negative result means it faded. Equal samples give zero.',
    ],
  ),
  autoencoders: guide(
    'Can one number recreate two readings?',
    'Copy the same number into both output slots. Try 10, then 12. Smaller errors mean a closer reconstruction.',
    'Error for 9 and 11',
    'Error for 7 and 13',
    (x) => [
      x === 10
        ? 'Both pairs are as close as they can get.'
        : `Move the copy ${x < 10 ? 'up' : 'down'} toward 10 to reduce both errors.`,
      'Both pairs average 10. Copying that average loses the gap between the readings, especially for 7 and 13.',
    ],
  ),
  variational: guide(
    'Why leave room for variation?',
    'The target is zero. A narrow spread keeps samples close to zero, but the model also pays for straying from a spread of 1. Change the width.',
    'Copying error',
    'Error plus spread penalty',
    (x, a, b) => [
      `The extra penalty is ${fmt(b - a)}.`,
      'A wider spread makes the samples less accurate. A very narrow one costs more in penalties. The total is lowest near 0.58.',
    ],
  ),
  diffusion: guide(
    'Why is a faint image harder to restore?',
    'Keep the noise prediction errors fixed. Weaken the original signal and watch the errors in the restored pixel.',
    'Pixel error if off by 0.05',
    'Pixel error if off by 0.10',
    (x, a) => [
      x === 1
        ? 'There is no noise to subtract.'
        : `A noise mistake of 0.05 becomes a pixel error of ${fmt(a)}.`,
      'Restoring the pixel means dividing by the signal strength. When that number is small, even a little leftover noise grows.',
    ],
  ),
  'graph-networks': guide(
    'How long until the last stop hears the news?',
    'Stop A starts 12 minutes late. A message can travel only one stop per round. Add rounds until stop C changes.',
    'Stop A',
    'Stop C',
    (x) => [
      x === 0
        ? 'Only A knows about the delay.'
        : x === 1
          ? 'B has heard the news. C still shows zero.'
          : x === 2
            ? 'C gets its first delay through B.'
            : 'The three estimates are getting closer.',
      'Each stop keeps half its delay and takes the other half from its neighbors’ previous estimates.',
    ],
    ' min',
  ),
  contrastive: guide(
    'Can the best match get less than half?',
    'One recording beats every rival by the same amount. Increase its lead until it wins over half the probability in both groups.',
    'Against one rival',
    'Against eight rivals',
    (_, a, b) => [
      b > 50
        ? 'The best match wins over half in both groups.'
        : a > 50
          ? 'Only the smaller group gives it more than half.'
          : 'Neither gives it more than half.',
      'All rivals share the probability. More rivals divide the available share more ways, even if each is a weaker match.',
    ],
    '%',
  ),
  'policy-gradient': guide(
    'Can either route teach the same lesson?',
    'The short route earns 4 points and the long one earns 2. Change the expected reward. Watch how each trip would change the preference for short.',
    'Update after a short trip',
    'Update after a long trip',
    (_, a, b) => [
      a === b
        ? 'Both trips give the same update.'
        : `The two updates differ by ${fmt(Math.abs(a - b))}.`,
      'Beating expectations on a short trip favors short. Falling short on a long trip also favors short. At 3 points the two effects match.',
    ],
  ),
  retrieval: guide(
    'Do more passages mean more facts?',
    'We need three facts about a phone. Give the search system more room and compare taking passages in order with skipping repeated facts.',
    'In rank order',
    'Skip repeats',
    (_, a, b) => [
      `${Math.round((a * 3) / 100)} of 3 facts versus ${Math.round((b * 3) / 100)} of 3.`,
      'A second passage about the camera uses up a slot that could have covered the battery or warranty.',
    ],
    '%',
  ),
  clustering: guide(
    'Where should the pickup point go?',
    'Homes sit at blocks 1, 3 and 8. Moving the pickup point changes everyone’s walk. Square each distance and add them. Lower is better.',
    'Cost at your block',
    'Cost at block 4',
    (_, a, b) => [
      a === b
        ? 'Block 4 gives the shortest total squared distance.'
        : `Your choice adds ${fmt(a - b)} to the cost.`,
      'Squaring makes long walks count more. The average location balances those costs.',
    ],
  ),
  forecast: guide(
    'Which sales forecast is closer?',
    'Yesterday the bakery sold 50 items. Last Monday it sold 80. Set today’s sales and compare how far off each guess was.',
    'Error using yesterday',
    'Error using last Monday',
    (_, a, b) => [
      lower(a, b, 'Yesterday is closer.', 'Last Monday is closer.', 'The two forecasts tie.'),
      'At 65 sales both miss by 15. Check many Mondays before deciding which pattern to trust.',
    ],
  ),
  pipelines: guide(
    'Did the model get worse?',
    'The model misses 5% of routine tickets and 25% of urgent ones. Increase the urgent share while keeping both error rates fixed.',
    'Expected errors',
    'Observed errors',
    (_, a, b) => [
      a === b
        ? 'The mix alone can explain 16%.'
        : a < b
          ? 'The mix predicts fewer errors than observed.'
          : 'The mix predicts more errors than observed.',
      'A busier queue of difficult tickets can raise the overall error rate. Check each type separately.',
    ],
    '%',
  ),
  decisions: guide(
    'Do the reminders pay for themselves?',
    'Sending 1,000 reminders costs $400. Every extra visitor brings in $20. Increase the extra visitors per hundred.',
    'Extra revenue',
    'Reminder cost',
    (x, a, b) => [
      lower(a, b, `Short by $${whole(b - a)}.`, `Ahead by $${whole(a - b)}.`, 'You break even.'),
      `${whole(10 * x)} extra visitors × $20 = $${whole(a)}. You need 20 extra visitors to cover the bill.`,
    ],
    '$',
  ),

  'chess-engine': guide(
    'What does looking one move further cost?',
    'Imagine that every player always has three choices or always has four. Look further ahead and count possible paths.',
    'Three choices each turn',
    'Four choices each turn',
    (x, a, b) => [
      x === 0 ? 'Both start at one position.' : `${whole(a)} paths versus ${whole(b)}.`,
      'Every new turn branches from every existing path. An extra choice matters more the deeper you search.',
    ],
  ),
  'chess-evaluation': guide(
    'Would you give up the rook?',
    'The rook is worth five pawns. A bishop is worth three. Add pawns to the bishop’s side until the values match.',
    'Bishop plus pawns',
    'Rook',
    (_, a, b) => [
      lower(
        a,
        b,
        'The rook is worth more.',
        'The bishop and pawns are worth more.',
        'The trade is even on paper.',
      ),
      'Two pawns close the gap. The position of the pieces can still change which side you prefer.',
    ],
  ),
  minimax: guide(
    'Which move is safe against a tough opponent?',
    'Move B guarantees 4 points. With A, your opponent can leave you 9 points or the value you choose below. Change that second reply.',
    'Worst case for A',
    'Worst case for B',
    (_, a, b) => [
      lower(a, b, 'B guarantees more.', 'A guarantees more.', 'Both guarantee 4 points.'),
      'Assume the opponent gives you the smaller payoff. Pick the move with the better worst case.',
    ],
  ),
  'alpha-beta': guide(
    'How much searching can you skip?',
    'You already have a move worth 6. A different move has eight possible replies, one of which leaves you only 3. Put that reply earlier or later.',
    'Replies checked before stopping',
    'Check every reply',
    (x) => [
      x === 8 ? 'You checked every reply.' : `You skipped ${8 - x} of 8 replies.`,
      'Once you find the reply worth 3, you know the opponent can hold you below 6. The other replies cannot rescue the move.',
    ],
  ),
  cbam: guide(
    'Can a strong edge fade behind a texture?',
    'An edge starts at strength 6 after the first filter. Change the fraction it keeps at its location. The texture stays at 2.4.',
    'Edge after the gate',
    'Texture',
    (_, a, b) => [
      lower(a, b, 'The texture is stronger.', 'The edge is stronger.', 'They are equally strong.'),
      'The gate multiplies the edge by the fraction you choose. Keeping 40% gives exactly 2.4.',
    ],
  ),
  unet: guide(
    'How much does bringing back detail cost?',
    'The decoder makes eight output maps. Feed it more saved maps from earlier layers and watch its parameter count.',
    'With saved maps',
    'Without saved maps',
    (x, a, b) => [
      `${whole(a - b)} extra weights.`,
      'Each output needs a 3 × 3 filter for every extra input map. That is 9 weights × 8 outputs, or 72 per map.',
    ],
  ),
  'channel-attention': guide(
    'Can a single bright spot open the gate?',
    'Four pixels have an average of 2. Brighten one and dim the others to keep that average fixed. A gate of 1 lets everything through.',
    'Use average and peak',
    'Only use the average',
    (_, a, b) => [
      a === b
        ? 'Both gates let through the same amount.'
        : `Using the peak lets through ${whole(a * 100)}% instead of ${whole(b * 100)}%.`,
      'The average hides where the brightness went. The peak tells the gate that one pixel stands out.',
    ],
  ),
  'spatial-attention': guide(
    'Is this bright pixel part of a stripe?',
    'The center stays at 6. Brighten both neighbors. A gate closer to 1 keeps more of the center pixel.',
    'With these neighbors',
    'With dark neighbors',
    (_, a) => [
      `The gate keeps ${whole(a * 100)}% of the center.`,
      'The gate reads a neighborhood. A row of bright pixels gives it stronger evidence of a stripe than a single bright point.',
    ],
  ),
  'segmentation-training': guide(
    'Can every mark be right and still miss part of the object?',
    'The object covers 50 pixels. You marked 40. Move more marks inside the object. Both scores reach 1 only for a perfect match.',
    'Dice score',
    'Intersection over union',
    (x) => [
      `${50 - x} missed pixels and ${40 - x} extra marks.`,
      'Dice counts the shared pixels twice. Intersection over union counts them once. Even 40 correct marks leave 10 pixels missing.',
    ],
  ),
  recommender: guide(
    'Would you trust a perfect match on two films?',
    'One viewer always agrees with you. Another agrees most of the time across 20 films. Add films to the perfect match and compare scores.',
    'Perfect agreement',
    'Good match on 20 films',
    (_, a, b) => [
      a > b ? 'The perfect match now wins.' : 'The good match on 20 films wins.',
      'The system discounts agreement based on very few films. More shared films shrink that discount.',
    ],
  ),
  'neighbor-scores': guide(
    'How much should one fan sway your rating?',
    'You usually give three stars. One viewer suggests five. Make that viewer’s taste less like yours.',
    'Include your usual rating',
    'Trust the fan alone',
    (_, a) => [
      `Your estimate is ${whole(a)} stars.`,
      'With a single vote, dividing by its weight cancels that weight. Adding your usual rating gives a weak vote less influence.',
    ],
  ),
  ranking: guide(
    'Does moving down the list matter?',
    'Only five movies fit on screen. Move your favorite down the list and compare two ways of judging the ranking.',
    'Visible in the top five',
    'Credit for position',
    (x) => [
      x > 5
        ? 'Off screen. Both scores are zero.'
        : x === 1
          ? 'First place earns full credit.'
          : `Still visible, but position ${x} earns only 1/${x} credit.`,
      'A visibility check treats all five slots alike. Position credit rewards showing the movie sooner.',
    ],
  ),
  'anomaly-detection': guide(
    'Can two ordinary readings make an odd pair?',
    'Heat is one unit above normal. Vibration usually follows it. Move vibration from below normal to above it. Higher scores look stranger.',
    'How unusual is the gap?',
    'Largest individual change',
    (x) => [
      x === 1
        ? 'The readings move together.'
        : `Heat and vibration are ${fmt(Math.abs(1 - x))} units apart.`,
      'Each unit is one typical change for that sensor. The gap is usually only half a unit, so disagreement stands out.',
    ],
  ),
  mahalanobis: guide(
    'Which pair of readings looks unusual?',
    'One pair rises together. The other moves in opposite directions. Change how closely healthy sensors usually move together. A larger distance looks stranger.',
    'Both rise',
    'One rises, one falls',
    (x) => [
      x === 0
        ? 'Both directions are equally unusual.'
        : x > 0
          ? 'Opposite movement stands out.'
          : 'Moving together stands out.',
      'A change is more surprising along a direction that healthy readings rarely take.',
    ],
  ),
  'alert-policy': guide(
    'When are extra alarms worth it?',
    'The sensitive rule catches one extra fault. It also raises eight extra false alarms at $5 each. Change the cost of a missed fault.',
    'Sensitive rule',
    'Medium rule',
    (_, a, b) => [
      lower(
        a,
        b,
        'The sensitive rule costs less.',
        'The medium rule costs less.',
        'Both rules cost the same.',
      ),
      'The extra alarms cost $40. Catching one more fault pays for them when a miss costs more than $40.',
    ],
    '$',
  ),
}
