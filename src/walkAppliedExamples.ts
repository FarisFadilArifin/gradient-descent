import type { WalkSpec } from './walkSpec.ts'

export const appliedSpecs: Record<string, WalkSpec> = {
  clustering: {
    title: 'Which delivery hub gets the next stop?',
    input: 'Street number',
    options: [2, 5, 8],
    diagram: ['fork', 'west', 'east', 'route'],
    caption: 'Distance to each hub',
    steps: [
      [
        'stop = @',
        'A customer lives on a straight street. Use their street number as a one-dimensional location.',
      ],
      [
        'west = abs(stop - 1)',
        'Measure the distance to the hub at number one. Absolute value ignores direction.',
      ],
      ['east = abs(stop - 9)', 'Compute the distance to the other center at number nine.'],
      [
        'near = west <= east',
        'Choose the closer center. The equals sign settles a tie in favor of the western hub.',
      ],
      [
        'route = "West" if near else "East"',
        'Assign the stop to its nearest cluster. A later k-means step would update the centers.',
      ],
    ],
    finish: 'The stop joins {route}. Which address lies exactly on the boundary?',
  },
  forecast: {
    title: 'Which day should guide Monday’s bake?',
    input: 'Monday sales',
    options: [80, 100, 140],
    diagram: ['bars', 'recent', 'weekly', 'actual'],
    caption: 'Loaves sold',
    steps: [
      [
        'actual = @',
        'Choose the Monday sales we will reveal for scoring. Neither forecast gets to use this answer.',
      ],
      ['recent = 140', 'The simplest forecast repeats Sunday’s busy bakery sales.'],
      [
        'weekly = 90',
        'A seasonal rule repeats last Monday’s sales instead, preserving the weekday rhythm.',
      ],
      [
        'miss = abs(actual - recent)',
        'Measure how many loaves the one-day forecast missed in either direction.',
      ],
      [
        'gain = miss - abs(actual - weekly)',
        'Subtract the seasonal miss. A positive difference means the weekly forecast was closer.',
      ],
    ],
    finish:
      'The weekly rule saved {gain} loaves of error. Would you trust one Monday enough to switch production rules?',
  },
  'forecast-gaps': {
    title: 'Which orders have an answer yet?',
    input: 'Today',
    options: [5, 7, 9],
    diagram: ['timeline', 'ends', 'today'],
    caption: 'Day each label becomes available',
    steps: [
      [
        'days = [1, 3, 5, 7]',
        'Four orders were placed on these days. We want to predict whether each one was returned.',
      ],
      [
        'delay = 2',
        'The return window lasts two days. Before it closes a missing return is still uncertain.',
      ],
      [
        'ends = [d + delay for d in days]',
        'Add the waiting period to each order date. These are the first usable label dates.',
      ],
      [
        'today = @',
        'Stop the training clock at the close of day {today}. Later outcomes cannot enter the model.',
      ],
      [
        'usable = sum(d<=today for d in ends)',
        'Compare each label date with today. Python counts True as one and False as zero.',
      ],
    ],
    finish:
      'Only {usable} labels are ready. An order can already exist while its outcome still belongs to the future.',
  },
  pipelines: {
    title: 'Did the sensor drift or change units?',
    input: 'Reading',
    options: [20, 25, 30],
    diagram: ['bars', 'expected', 'broken'],
    caption: 'Temperature fed to the model',
    steps: [
      [
        'celsius = @',
        'A greenhouse sensor reports degrees Celsius. The trained model expects this scale too.',
      ],
      ['wire = celsius * 1.8 + 32', 'A firmware change switches the transmitted number to Fahrenheit.'],
      [
        'broken = wire',
        'A pipeline that trusts the old unit silently passes the larger number to the model.',
      ],
      [
        'expected = (wire - 32) / 1.8',
        'Undo the offset first and then divide by the scale factor to recover Celsius.',
      ],
      [
        'gap = round(broken - expected, 1)',
        'Compare inputs to the same model before blaming its weights for a sudden shift.',
      ],
    ],
    finish:
      'The unchecked feature was off by {gap} degrees on the model’s scale. Which unit should a pipeline test verify?',
  },
  decisions: {
    title: 'Did a reminder really save a customer?',
    input: 'Stayed alone',
    options: [60, 75, 90],
    diagram: ['subtract', 'called', 'control', 'lift'],
    caption: 'Customers retained per 100',
    steps: [
      [
        'called = 80',
        'In a randomized trial, eighty of one hundred customers stayed after receiving a call.',
      ],
      ['control = @', 'Choose how many stayed in an equally sized group with no calls.'],
      [
        'lift = called - control',
        'Subtract control retention to estimate how many additional customers the calls kept per hundred.',
      ],
      [
        'value = 10 * lift',
        'Each additional retained customer contributes ten dollars. Negative lift reduces value.',
      ],
      ['net = value - 100', 'Calling everyone cost one dollar each. Deduct the full campaign cost.'],
    ],
    finish:
      'The estimated net is ${net}. A high retention rate among people called can coexist with a losing campaign.',
  },
  'chess-engine': {
    title: 'Can the rook leave its king’s file?',
    input: 'Rook file',
    options: [3, 4, 5],
    choices: ['d', 'e', 'f'],
    diagram: ['pin', 'file'],
    caption: 'White king on e1, black rook on e8',
    steps: [
      ['king = 4', 'Count files from zero, so e is file four. The white king sits on e1.'],
      ['rook = 4', 'An enemy rook on e8 aims down the same otherwise empty file.'],
      ['file = @', 'Try moving the shielding white rook from e2 to d2 or f2, or along its file to e3.'],
      ['safe = file == king', 'A destination on the king’s file still blocks the ray in this position.'],
      [
        'exposed = king == rook and not safe',
        'The attack reaches the king only if the files align and the shield moved away.',
      ],
    ],
    finish:
      'Does the move expose the king? {exposed}. A pinned rook can slide along the file but cannot step aside here.',
  },
  'chess-evaluation': {
    title: 'Is a rook worth the recapture?',
    input: 'Piece lost',
    options: [1, 3, 9],
    choices: ['pawn', 'knight', 'queen'],
    diagram: ['subtract', 'won', 'lost', 'swing'],
    caption: 'Material in pawn units',
    steps: [
      ['won = 5', 'White captures a rook. A simple material evaluator values it at five pawns.'],
      [
        'lost = @',
        'Black immediately recaptures the attacking piece. Choose what White had to give up.',
      ],
      [
        'swing = won - lost',
        'Score both captures from White’s perspective. The second one reduces White’s gain.',
      ],
      ['start = -2', 'White entered the exchange two pawns behind.'],
      [
        'final = start + swing',
        'Update the position score with the net exchange. This calculation ignores tactics and king safety.',
      ],
    ],
    finish: 'White finishes at {final}. Which capture improves the score without putting White ahead?',
  },
  minimax: {
    title: 'Would a careful opponent spring the trap?',
    input: 'Worst reply',
    options: [-6, 0, 4],
    diagram: ['max', 'grab', 'safe', 'best'],
    caption: 'Guaranteed score for White',
    steps: [
      ['reply = @', 'After White grabs a pawn, one Black reply leaves White with this score.'],
      ['other = 5', 'A tempting mistake by Black would give White five points.'],
      [
        'grab = min(reply, other)',
        'Black tries to lower White’s score. Keep the worse outcome of the two replies.',
      ],
      ['safe = 1', 'White can instead choose a quiet line that guarantees one point.'],
      [
        'best = max(grab, safe)',
        'At White’s turn take the larger guaranteed value. Alternating min and max models opposing goals.',
      ],
    ],
    finish:
      'White can secure {best}. Would you still grab the pawn if Black always found the strongest reply?',
  },
  'alpha-beta': {
    title: 'When can the engine skip a reply?',
    input: 'First reply',
    options: [-2, 3, 6],
    diagram: ['bars', 'alpha', 'bound'],
    caption: 'Scores for the maximizing side',
    steps: [
      ['alpha = 3', 'A fully searched move already guarantees White three points.'],
      [
        'reply = @',
        'Inspect Black’s first reply to a different White move. The resulting value is {reply} for White.',
      ],
      [
        'bound = min(9, reply)',
        'The reply node chooses the minimum. Starting at an upper limit of nine, tighten it after one reply.',
      ],
      [
        'prune = bound <= alpha',
        'Further replies can only keep or lower this minimum. Stop when it cannot beat the known option.',
      ],
      [
        'saved = 4 if prune else 0',
        'Suppose four replies remain. Count how many this cutoff lets the engine skip.',
      ],
    ],
    finish:
      'The cutoff saves {saved} replies. At a tie it preserves the best score even if another move could also achieve it.',
  },
  'monte-carlo-tree-search': {
    title: 'Which chess move earns one more simulation?',
    input: 'Visits',
    options: [1, 4, 16],
    diagram: ['mix', 'mean', 'bonus', 'score'],
    caption: 'Search priority',
    steps: [
      [
        'visits = @',
        'Choose how many times a candidate move has been tried. Hold the parent’s exploration factor fixed.',
      ],
      ['mean = 0.5', 'The current estimated reward is half a point per simulation.'],
      [
        'bonus = 0.8 / visits ** 0.5',
        'Divide the fixed exploration factor by the square root of visits. Little-tested moves get more attention.',
      ],
      [
        'score = mean + bonus',
        'Add estimated reward and exploration bonus. The sum can exceed one because it ranks moves.',
      ],
      [
        'explore = score > 0.8',
        'Compare with another move whose current priority is 0.8. The higher score gets the next simulation.',
      ],
    ],
    finish:
      'Does this move earn another trial? {explore}. Try sixteen visits. The reward stays the same while the bonus falls.',
  },
  cbam: {
    title: 'Can a scratch survive two attention gates?',
    input: 'Location gate',
    options: [0, 0.5, 1],
    diagram: ['trail', 'raw', 'channel', 'final'],
    caption: 'Scratch detector response',
    steps: [
      ['raw = 10', 'A filter fires strongly at a mark on a metal plate.'],
      [
        'channel = 0.6 * raw',
        'Channel attention keeps sixty percent of this detector across the whole image.',
      ],
      [
        'gate = @',
        'Choose a spatial weight at the mark. Other locations can receive different weights.',
      ],
      [
        'final = channel * gate',
        'Multiply the filtered response by the local weight. The gates act in sequence.',
      ],
      ['flag = final >= 4', 'A simplified inspection rule highlights responses of four or more.'],
    ],
    finish:
      'Should we highlight the mark? {flag}. Even a fully open spatial gate cannot restore what channel attention removed.',
  },
  unet: {
    title: 'Can a tiny rim survive shrinking?',
    input: 'Skip weight',
    options: [0, 0.5, 1],
    diagram: ['tiles', 'rim', 'output'],
    caption: 'Reconstructed rim pixels',
    steps: [
      ['rim = [0, 1, 0, 0]', 'A single bright pixel marks the rim. The other three are background.'],
      [
        'coarse = sum(rim) / 4',
        'Compress the four pixels to one average. Its value no longer tells us where the rim was.',
      ],
      ['w = @', 'Choose how much detail the decoder receives through a skip connection.'],
      [
        'output = [coarse+w*x for x in rim]',
        'At each location add a weighted copy of the original feature to the coarse estimate.',
      ],
      [
        'peak = max(output)',
        'Read the strongest reconstructed activation. These are feature scores and can exceed one.',
      ],
    ],
    finish:
      'The brightest score is {peak}. At zero skip weight, can any location tell you where the original rim was?',
  },
  'channel-attention': {
    title: 'Can one glint wake an entire feature map?',
    input: 'Glint',
    options: [0, 4, 8],
    diagram: ['line', 'pixels'],
    caption: 'Feature strength across a part',
    steps: [
      ['glint = @', 'Vary a reflection on one pixel while keeping the other three detections fixed.'],
      [
        'pixels = [1, 1, glint, 1]',
        'All four values belong to the same feature channel. The reflection is at index two.',
      ],
      [
        'mean = sum(pixels) / 4',
        'Squeeze the map into one average. Even a distant highlight can change it.',
      ],
      [
        'gate = mean / (1 + mean)',
        'Use a simple bounded gate to turn the average into one shared multiplier.',
      ],
      [
        'remote = round(gate*pixels[0], 3)',
        'Apply that multiplier to the first pixel. Its original value stayed one throughout.',
      ],
    ],
    finish: 'The distant response is {remote}. Change only the glint and watch the channel-wide effect.',
  },
  'spatial-attention': {
    title: 'Where should the camera look for a crack?',
    input: 'Pixel',
    options: [0, 1, 2],
    choices: ['left', 'mid', 'right'],
    diagram: ['tiles', 'rim', 'crack'],
    caption: 'Two detector maps at three sites',
    steps: [
      ['rim = [8, 3, 1]', 'One feature map fires strongly along the left rim of a part.'],
      [
        'crack = [1, 4, 9]',
        'A second detector fires near a possible crack. The columns refer to the same sites.',
      ],
      ['i = @', 'Pick one spatial position. Use the same zero-based index for both channels.'],
      [
        'peak = max(rim[i], crack[i])',
        'Pool across channels at this site. A large response in either detector can draw attention.',
      ],
      [
        'attend = peak >= 7',
        'Threshold the local maximum to make a simple spatial mask. A learned gate could also inspect neighbors.',
      ],
    ],
    finish:
      'The mask says {attend}. Compare the left and right sites. A high maximum alone cannot tell which detector fired.',
  },
  'segmentation-training': {
    title: 'Can a 99% accurate mask miss the part?',
    input: 'Hits',
    options: [0, 5, 10],
    diagram: ['split', 'hits', 'missed'],
    caption: 'Ten foreground pixels',
    steps: [
      [
        'part = 10',
        'Only ten pixels out of a thousand belong to the part. All other pixels are background.',
      ],
      [
        'hits = @',
        'Choose how many foreground pixels the mask finds. Assume it produces no false positives.',
      ],
      ['missed = part - hits', 'Count the foreground pixels silently labeled as background.'],
      [
        'accuracy = (1000 - missed) / 10',
        'Convert correct pixels into a percentage of all one thousand. Background dominates this score.',
      ],
      [
        'recall = 100 * hits / part',
        'Now divide correct foreground pixels by all actual foreground pixels. The background gets no vote.',
      ],
    ],
    finish:
      'Accuracy is {accuracy}% while recall is {recall}%. At zero hits, which score reveals that the object vanished?',
  },
  'boundary-iou': {
    title: 'How costly is a one-pixel slip?',
    input: 'Shift',
    options: [0, 1, 2],
    diagram: ['overlap', 'shift'],
    caption: 'Two narrow edge bands',
    steps: [
      [
        'width = 2',
        'Take a strip across an object edge. Its reference boundary band is two pixels wide.',
      ],
      ['shift = @', 'Slide the predicted band to the right. Keep both bands the same width.'],
      [
        'shared = max(0, width - shift)',
        'Only positions covered by both bands contribute to the intersection.',
      ],
      [
        'union = 2 * width - shared',
        'Add the widths, then remove the shared part once to avoid double counting.',
      ],
      [
        'iou = round(shared / union, 3)',
        'Divide overlap by the combined width. For equal-height strips this is also their area IoU.',
      ],
    ],
    finish:
      'Boundary IoU is {iou}. A small shift can separate thin bands completely even when the larger object still overlaps.',
  },
  recommender: {
    title: 'Can a harsh critic share your taste?',
    input: 'Critic offset',
    options: [-2, -1, 0],
    diagram: ['tiles', 'yours', 'critic'],
    caption: 'Stars for the same three films',
    steps: [
      ['yours = [3, 5, 4]', 'You rated three films. The middle film is your favorite.'],
      ['offset = @', 'Choose how much more strictly the critic awards stars.'],
      [
        'critic = [x+offset for x in yours]',
        'Shift every score by the same amount. The order of the films stays intact.',
      ],
      ['base = sum(critic) / 3', 'Find the critic’s personal average before comparing raw star counts.'],
      [
        'favorite = critic[1] - base',
        'Subtract the critic’s average from their rating of the middle film.',
      ],
    ],
    finish:
      'The critic places this film {favorite} star above average, just like you. A shared preference can survive different grading scales.',
  },
  'neighbor-scores': {
    title: 'Which friend should pick movie night?',
    input: 'Maya weight',
    options: [0.2, 0.5, 0.8],
    diagram: ['mix', 'maya', 'leo', 'stars'],
    caption: 'Weighted star contributions',
    steps: [
      ['w = @', 'Set the share of influence earned by Maya from earlier shared ratings.'],
      ['maya = 5 * w', 'Maya loved the film. Multiply her five stars by her share of the vote.'],
      [
        'leo = 1 * (1 - w)',
        'Leo gave one star. Give him the remaining influence so the weights sum to one.',
      ],
      [
        'stars = round(maya + leo, 2)',
        'Add both contributions. Nonnegative weights keep the prediction between one and five.',
      ],
      ['watch = stars >= 3', 'Start the film when the prediction reaches at least three stars.'],
    ],
    finish: 'The predicted rating is {stars}. Which friend has enough influence to change the plan?',
  },
  ranking: {
    title: 'Can a good movie be buried too deep?',
    input: 'Film rank',
    options: [1, 2, 4],
    diagram: ['line', 'feed', 'index'],
    caption: 'One relevant title in the feed',
    steps: [
      ['rank = @', 'Put the only movie the viewer wants at this one-based rank.'],
      ['index = rank - 1', 'Python counts from zero. Translate the position on screen to a list index.'],
      [
        'feed = [0]*index+[1]+[0]*(3-index)',
        'Build four slots. A one marks the relevant film and zeros mark distractions.',
      ],
      ['seen = feed[:2]', 'The viewer only scrolls through the first two positions.'],
      ['hit = 1 in seen', 'Check whether the relevant film appears anywhere in the visible slice.'],
    ],
    finish:
      'A top-two hit is {hit}. A catalog can contain the perfect choice yet fail the viewer who stops scrolling.',
  },
  'exposure-bias': {
    title: 'Which trailer won a fair chance?',
    input: 'Indie views',
    options: [10, 40, 80],
    diagram: ['bars', 'indie', 'studio'],
    caption: 'Plays per 100 impressions',
    steps: [
      [
        'views = @',
        'Choose how often the indie trailer appeared. The studio trailer always appeared a hundred times.',
      ],
      [
        'plays = 8',
        'Eight people played the indie film. Raw play counts alone rank it below the studio film’s twenty.',
      ],
      [
        'indie = 100 * plays / views',
        'Divide plays by opportunities to see the trailer. Report the rate per hundred impressions.',
      ],
      ['studio = 100 * 20 / 100', 'Apply the identical calculation to the studio film.'],
      [
        'leads = indie > studio',
        'Compare the observed rates. Different audiences can still make this comparison unfair.',
      ],
    ],
    finish:
      'Does the indie film lead? {leads}. Changing exposure can reverse the ranking without adding a single play.',
  },
  'anomaly-detection': {
    title: 'Is a quiet motor running too hot?',
    input: 'Vibration',
    options: [1, 4, 7],
    diagram: ['bars', 'expected', 'measured'],
    caption: 'Vibration at this temperature',
    steps: [
      ['heat = 70', 'The machine is operating at seventy degrees, a familiar temperature in the logs.'],
      ['expected = heat / 10', 'A fitted baseline predicts one vibration unit for every ten degrees.'],
      [
        'measured = @',
        'Choose the measured vibration. A low value is common when this machine runs cool.',
      ],
      [
        'gap = abs(measured - expected)',
        'Measure how unusual the combination is by comparing vibration with its temperature-specific expectation.',
      ],
      [
        'alarm = gap > 2',
        'Flag a discrepancy greater than two vibration units. This is an illustrative monitoring threshold.',
      ],
    ],
    finish:
      'The alarm is {alarm}. A familiar reading can be surprising in the wrong operating conditions.',
  },
  mahalanobis: {
    title: 'Which step escapes a narrow cloud?',
    input: 'Across',
    options: [0, 1, 2],
    diagram: ['bars', 'along', 'across'],
    caption: 'Distance in standard deviations',
    steps: [
      [
        'long = 4',
        'Move four units along the long axis of a sensor cloud. Its usual spread is four units.',
      ],
      [
        'short = @',
        'Choose a smaller movement across the cloud. Read both coordinates in the principal-axis frame.',
      ],
      [
        'along = long / 4',
        'Divide by the spread along the wide direction. This move is only one standard deviation.',
      ],
      [
        'across = short / 0.5',
        'The narrow axis has spread one half. Even one raw unit counts twice here.',
      ],
      [
        'square = along ** 2 + across ** 2',
        'Add the squared standardized coordinates to get squared Mahalanobis distance in this frame.',
      ],
    ],
    finish:
      'The squared distance is {square}. Which direction dominates when the raw sideways step is only one unit?',
  },
  'change-detection': {
    title: 'Can three ordinary readings trip an alarm?',
    input: 'Reading',
    options: [9, 11, 12],
    diagram: ['trail', 'first', 'second', 'third'],
    caption: 'Accumulated upward evidence',
    steps: [
      ['value = @', 'Feed the same reading for three seconds. The normal level is ten.'],
      [
        'excess = value - 10 - 0.5',
        'Subtract the normal level and a half-unit allowance. Only persistent positive excess should accumulate.',
      ],
      [
        'first = max(0, excess)',
        'Start the upward CUSUM at zero. A negative contribution cannot push it below zero.',
      ],
      [
        'second = max(0, first + excess)',
        'Add the second excess to the running score and apply the same floor.',
      ],
      [
        'third = max(0, second + excess)',
        'Repeat for the third reading. Compare the accumulated evidence with an alarm level of four.',
      ],
    ],
    finish:
      'The running score is {third}. Which stream crosses four even though no single reading is four above normal?',
  },
  'alert-policy': {
    title: 'Is a silent alarm worth the risk?',
    input: 'Sensitivity',
    options: [0, 1, 2],
    choices: ['low', 'mid', 'high'],
    diagram: ['mix', 'reviews', 'damage', 'cost'],
    caption: 'Daily monitoring cost',
    steps: [
      [
        'level = @',
        'Select a policy from least to most sensitive. Each was tested against the same day of sensor logs.',
      ],
      [
        'reviews = 5 * [1, 4, 12][level]',
        'Look up unnecessary inspections and multiply by five dollars per visit.',
      ],
      [
        'missed = [3, 1, 0][level]',
        'Look up undetected faults at the same setting. The strictest monitoring catches them all here.',
      ],
      ['damage = 30 * missed', 'Each missed fault costs thirty dollars.'],
      ['cost = reviews + damage', 'Add both costs so you can compare policies on the same day.'],
    ],
    finish: 'The daily cost is ${cost}. Which setting minimizes the sum of the two costs?',
  },
}
