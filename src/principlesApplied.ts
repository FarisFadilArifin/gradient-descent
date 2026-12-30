export default {
  clustering: {
    goals: ['Choose a distance that fits the task', 'Explain each update of a k-means center'],
    origin: 'What makes two observations close?',
    foundations: [
      'Suppose a courier wants two pickup points for a street. Everyone walks to the nearer one. Long walks draw complaints, so the courier chooses to count a walk of three blocks as nine units of inconvenience. Squaring a distance makes a single long walk matter more than several short ones.',
      'This choice gives us an objective, a number we want to make small. Add up the squared walks. Every possible placement of the pickup points now has a score. In k-means, k is the number of points we decide to place. Nobody supplies correct group names. This is an example of unsupervised learning.',
      'With more than one measurement, a walk becomes a distance in a space of features. Squaring and adding the differences along each axis gives squared Euclidean distance. Converting kilometers to meters makes that axis contribute a million times as much. Choose units that express which differences matter.',
    ],
    derivation: 'Why the average wins',
    reasoning: [
      'Hold one group fixed. Its members stand at 1, 3 and 8. At their mean, 4, the signed offsets are −3, −1 and 4. They add to zero. Put the pickup point one block farther right and each offset shrinks by one. The total squared cost grows from 26 to 29.',
      'For any shift d, squaring each new offset creates three terms. The original square stays, the middle term is −2d times the offset, and the last is d². The middle terms cancel because the offsets sum to zero. For n members we pay n copies of d². Moving to the mean can therefore only improve or preserve this score.',
      'Reassigning to the nearest center also cannot increase cost. The procedure can still settle on a poor arrangement because moving one center alone may never uncover a better division. Compare several starts at the same k.',
    ],
    formula: 'cost(mean + d) = cost(mean) + n × d²',
    application: 'Locate two pickup points',
    setup:
      'Place two pickup points for five homes along a street. The lambda gives min the distance from home x to each center, so it returns the index of the nearest one. Change the starting centers to [0, 5] and predict which group gets home 5.',
    code: 'from statistics import mean\nhomes = [0, 1, 5, 8, 9]\ncenters = [0, 9]\nfor _ in range(3):\n    groups = [[], []]\n    for x in homes:\n        i = min(range(2), key=lambda j: abs(x - centers[j]))\n        groups[i].append(x)\n    centers = [mean(g) if g else c\n               for g, c in zip(groups, centers)]\nprint([round(c, 2) for c in centers])',
    output: '[0.5, 7.33]',
    interpretation:
      'The first assignment sends 5 to the second group. The next dividing point is about 3.92, so that assignment survives. The calculation allows fractional locations. If the courier can use only existing shops, compare allowed locations against the original objective.',
    exercise:
      'For the homes at 1, 3 and 8, suppose the courier now pays per block walked. Would you still place the pickup point at 4?',
    solution:
      'At 4 the total walk is 3 + 1 + 4 = 8. At 3 it is 2 + 0 + 5 = 7. Moving away from the middle home costs two walkers more than it saves the third. The median wins for absolute distances.',
  },
  forecast: {
    goals: ['Build a time-respecting backtest', 'Choose a baseline and measure its errors'],
    origin: 'Make the clock part of the input',
    foundations: [
      'A forecast has two dates. The origin is the moment someone has to act. The horizon is how far ahead the prediction reaches. A restaurant ordering produce on Tuesday for Friday needs a three-day forecast. A model that predicts Friday from Thursday evening’s reservations solves an easier problem.',
      'Imagine covering every page of a ledger after Tuesday. A lag is a measurement on an earlier page, such as last Friday’s orders. A seasonal lag reaches back one cycle from the target. Repeating the same weekday can capture a weekly pattern without estimating any parameters.',
      'The ledger must also reflect reporting delays. An order made Tuesday but entered on Wednesday is missing at Tuesday’s deadline. Reconstructing a past prediction with that order included creates leakage, meaning the model gets information that would have been unavailable.',
    ],
    derivation: 'How to replay a decision fairly',
    reasoning: [
      'Move the origin forward one day at a time. At each origin, fit using only data available then and save one prediction for the specified horizon. This rolling backtest creates the errors a planner might actually have experienced. Compare methods on exactly the same target dates.',
      'Let y be the actual order count and f the forecast. A miss of +6 followed by −6 averages to zero, yet both shifts needed six adjustments. Taking the absolute value before averaging gives a mean absolute error of six orders. Keep signed errors separately to see persistent shortages.',
      'A holiday can dominate a short test. Group errors by ordinary days and holidays before deciding whether a complicated calendar model earns its maintenance cost.',
    ],
    formula: 'MAE = sum of |y − f| over N forecasts ÷ N',
    application: 'Replay a café’s first week of forecasts',
    setup:
      'The café recorded two weeks of daily orders. For each day t in week two, orders[t-lag] looks back either one day or one week. Predict which forecast will come closer on the second Saturday, when sales reach 92.',
    code: 'from statistics import mean\norders = [50, 48, 52, 51, 60, 95, 90,\n          53, 49, 55, 51, 62, 92, 91]\nfor lag in [1, 7]:\n    errors = [orders[t] - orders[t-lag]\n              for t in range(7, len(orders))]\n    print(lag, round(mean(map(abs, errors)), 2))',
    output: '1 13.29\n7 1.86',
    interpretation:
      'Both rules predict the same seven days. The one-day rule struggles when weekend traffic arrives and leaves. This small replay justifies keeping the weekly rule as a benchmark while collecting more cycles, including weeks when the schedule changes.',
    exercise:
      'Tuesday’s order must cover Friday. Which lags relative to Friday are available if final sales figures arrive one day late?',
    solution:
      'At Tuesday’s deadline the last complete day is Monday. Friday minus four days is Monday, so the shortest usable lag is four. A seven-day lag is also safe. A three-day lag includes Tuesday’s unfinished total and would overstate what the planner knew.',
  },
  pipelines: {
    goals: [
      'Separate a change in traffic from a change in model quality',
      'Trace a prediction back to its raw inputs',
    ],
    origin: 'What exactly did the model receive?',
    foundations: [
      'Suppose a support team predicts whether a ticket will miss its deadline. A raw ticket records two timestamps. The model expects a number of hours since creation. The subtraction, time zone conversion and treatment of missing dates belong to the model’s behavior just as much as its learned weights do.',
      'Write down the expected type, unit, allowed range and time of availability of each measurement. This agreement is a data contract. A number expressed in seconds can pass a type check intended for hours. A known example with a two-hour gap catches that mistake immediately.',
      'Keep a small collection of raw examples and their expected features. Send the same examples through training and live processing and compare individual values. This catches disagreements that disappear in a batch average.',
    ],
    derivation: 'Can the mix alone explain the change?',
    reasoning: [
      'Divide 100 tickets into 80 routine and 20 urgent. Suppose the model misses 5% of routine cases and 25% of urgent ones. It will make about four mistakes in the first group and five in the second. The expected overall error is 9%.',
      'Let p be the fraction of urgent tickets, u the urgent error rate and r the routine error rate. The two groups account for fractions p and 1 − p of the incoming work. Weighting their error rates by those shares recovers the total error rate.',
      'Now change p alone. Each extra percentage point of urgent work replaces routine work and adds 0.2 percentage points of expected error. This calculation gives a benchmark for the new mix. An unexplained gap deserves inspection once the outcomes arrive.',
    ],
    formula: 'expected error = p × u + (1 − p) × r',
    application: 'Audit a change in ticket traffic',
    setup:
      'The support team recorded 160 mistakes today. The sum loops over ticket types, multiplying each count by that type’s old error rate. Change the mix to 500 routine and 500 urgent tickets and predict how the unexplained gap moves.',
    code: 'old_rates = {"routine": 0.05, "urgent": 0.25}\ntoday = {"routine": 600, "urgent": 400}\nexpected = sum(today[k] * old_rates[k] for k in today)\nobserved = 160\nprint(round(expected), round(observed - expected))',
    output: '130 30',
    interpretation:
      'The new mix predicts 130 mistakes per thousand under the old rates. The team saw 30 more. Verify that all thousand tickets have had time to resolve, then check error rates within each category and replay a sample through both feature pipelines.',
    exercise:
      'An outage makes the urgency field blank on half of today’s requests. Should the team label all blanks routine and keep using the calculation?',
    solution:
      'That would make the group shares depend on the outage. Track a separate missing category and compare raw events with processed tickets. Without a defensible error rate for missing cases, report the known-group estimate separately and flag the coverage gap.',
  },
  decisions: {
    goals: ['Estimate a break-even change in behavior', 'Compare interventions under uncertainty'],
    origin: 'What is one action worth?',
    foundations: [
      'Consider a tutor deciding whom to remind about an upcoming class. A prediction that someone will be absent is useful only if a reminder can change the outcome. A student who has moved away might be almost certain to miss class and completely unaffected by the message.',
      'For any one student, we observe attendance after sending a message or attendance without one. We never observe both for the same class. Random assignment lets us estimate the missing comparison across groups because it gives each group the same mix of characteristics in expectation.',
      'Define lift as the attendance rate among everyone assigned a reminder minus the rate among everyone assigned no reminder. Keeping unopened messages in the reminder group measures what happens when the tutor implements the policy. Restricting the comparison to students who open messages would select a different group.',
    ],
    derivation: 'Turn a rate difference into a budget',
    reasoning: [
      'Call the gain per extra attendee v and the cost per attempted reminder c. For N attempts and an estimated lift d, we expect N × d additional attendees. Multiply by v, then subtract the bill for all N attempts. A lift of five percentage points enters as 0.05.',
      'Dividing both sides of the break-even condition by N and then by v gives d = c ÷ v for positive v. If a message costs $1 and an extra seat contributes $25, the reminder must raise attendance by four percentage points.',
      'This assumes empty seats and spare teaching capacity. Once the room fills, an extra attendee may displace another student, reducing the value of the next reminder.',
    ],
    formula: 'net gain = N × (d × v − c)',
    application: 'Compare two reminder policies',
    setup:
      'Each row describes a trial of one reminder method. The loop unpacks the method, attendance with and without reminders, and cost per attempt. Lower the call cost to $1 and predict which method earns more.',
    code: 'for name, attended, control, cost in [\n    ("text", 164, 150, 1),\n    ("call", 170, 150, 3),\n]:\n    n = 200  # per randomized group\n    extra = attended - control\n    net = 25 * extra - n * cost\n    print(name, extra, net)',
    output: 'text 14 150\ncall 20 -100',
    interpretation:
      'Calls produced more extra attendees in this trial, but their higher cost consumed the gain. Repeat the cheaper policy on a new group and check whether plausible attendance gains still exceed the break-even rate before committing the full budget.',
    exercise:
      'A $100 setup fee covers the entire text campaign. At the observed seven-point lift, how many attempts cover both setup and message costs?',
    solution:
      'Each attempt contributes 0.07 × $25 − $1 = $0.75 in expectation. Dividing $100 by $0.75 gives 133⅓ attempts. Round up to 134. A lower true lift would increase the required audience.',
  },
  'chess-engine': {
    goals: [
      'Identify the state required for a legal move',
      'Check move generation with counts at fixed depths',
    ],
    origin: 'What must a position remember?',
    foundations: [
      'Imagine saving a chess game as a photograph. It preserves the pieces, but which side moves next? Can a king still castle after walking away and returning? Did the opposing pawn just advance two squares? A photograph alone cannot answer these questions.',
      'A state is the information needed to determine what can happen next. For legal moves, store piece locations, the player to move, castling rights and any available en passant capture. En passant lets a pawn capture an adjacent pawn immediately after its two-square advance. A full game also needs draw information, including prior positions for repetition.',
      'Generate candidate moves from the pieces and occupancy. A sliding piece stops at the first occupied square on each ray. An enemy piece can be captured there. A friendly piece blocks the ray. King safety and special rules such as crossing an attacked square while castling further restrict the candidates.',
    ],
    derivation: 'Counting paths exposes broken state',
    reasoning: [
      'Draw the current position as the root of a tree. Each legal move creates a child position. A ply means one move by one side. To count paths of exactly d plies, make each legal move and count the continuations of length d − 1, then add those counts.',
      'At depth zero there is exactly one way to make no moves, even if the game just ended. At positive depth a position with no legal moves contributes zero. This convention makes a two-ply count from the initial chess position equal to 20 × 20 = 400.',
      'Two paths may arrive at the same position. Counting both is intentional. If an undo leaves behind a captured piece or altered rights, counts for subsequent siblings may change.',
    ],
    formula: 'paths(state, 0) = 1  ·  paths(state, d) = Σ paths(child, d − 1) for d > 0',
    application: 'Test the counter on a tiny race',
    setup:
      'Practice counting move sequences in a game where each player takes one or two stones. Each call to paths tries a legal removal and calls itself with one fewer turn to explore. Change the starting pile from three to four and sketch the two-turn paths.',
    code: 'def paths(stones, depth):\n    if depth == 0:\n        return 1\n    return sum(paths(stones - n, depth - 1)\n               for n in (1, 2) if n <= stones)\n\nprint([paths(3, d) for d in range(5)])',
    output: '[1, 2, 3, 1, 0]',
    interpretation:
      'A player removes one or two stones per turn. From three stones the two-ply paths are 1 then 1, 1 then 2, and 2 then 1. This tiny tree lets you verify the recursion by hand before testing chess rules.',
    exercise: 'Why does returning one whenever the game ends inflate the count at depth three?',
    solution:
      'The paths 1 then 2 and 2 then 1 finish after two turns. Counting them again at depth three adds two nonexistent continuations. Only three successive removals of one stone reach exactly three turns.',
  },
  'chess-evaluation': {
    goals: ['Build a score from piece counts', 'Distinguish a static estimate from a forced outcome'],
    origin: 'How do you score an unfinished game?',
    foundations: [
      'The rules supply a precise result at the end of a game. A search usually runs out of time much earlier. An evaluation function converts a position into an estimate that lets the engine compare two unfinished lines of play.',
      'Begin with exchanges. If a player gives up a bishop for two pawns, what resources remain on the board? Assigning a fixed value to each piece type turns every possible inventory into a sum. A pawn is the unit. A knight or bishop is worth about three of those units in a simple model.',
      'This model assumes the value of each piece is independent of its neighbors. Two bishops covering opposite square colors can work especially well together. A pawn one step from promotion can be unusually valuable. These are concrete reasons to add features beyond piece counts.',
    ],
    derivation: 'Make the point of view explicit',
    reasoning: [
      'For each type t, subtract Black’s count from White’s count. Multiply that difference by the piece value vₜ and add across types. Swapping colors reverses every difference, so the result changes sign. Equal inventories give zero even when one player has a winning attack.',
      'If White is ahead by a bishop and behind by a pawn, the balance is +3 − 1 = +2. A routine that always evaluates from the side about to move must return −2 when Black is to move. Changing turns alone does not change the underlying material.',
      'Check the rules for terminal outcomes before calling this estimate. Checkmate takes priority over any material balance. Stalemate is a draw even when one side has an overwhelming inventory.',
    ],
    formula: 'White balance = Σ vₜ × (white countₜ − black countₜ)',
    application: 'Audit a proposed exchange',
    setup:
      'The exchange changes White’s material advantage. In balance.items(), k names a piece and n counts how many more of it White has, with negative counts favoring Black. Raise the rook’s value to six and predict which position gains.',
    code: 'values = {"pawn": 1, "bishop": 3, "rook": 5}\ndef score(balance):\n    return sum(values[k] * n for k, n in balance.items())\n\nbefore = {"bishop": 1, "pawn": -1}\nafter = {"rook": 1, "pawn": -3}\nprint(score(before), score(after))',
    output: '2 2',
    interpretation:
      'Both inventories give White a two-pawn lead. The exchange preserves the simple score. To choose between them, inspect which pawns can promote and whether the rook has open lines. The tie identifies a decision the model lacks features to resolve.',
    exercise:
      'A bishop capture wins a pawn but allows a rook to take that bishop. What material change should the engine report for the capturing side?',
    solution:
      'One pawn gained and one bishop lost gives 1 − 3 = −2. Evaluating after the first capture alone reports +1. A short extension through immediate recaptures can reduce this error at the search boundary.',
  },
  minimax: {
    goals: [
      'Compute a guaranteed score from a game tree',
      'Identify what changes when you search one ply deeper',
    ],
    origin: 'A plan includes the other player’s turn',
    foundations: [
      'Imagine choosing between two doors. Behind each door a rival selects which prize you receive. You both know all the prizes. The rival wants your prize to be as small as possible. Would the average prize behind each door help you choose?',
      'The average assumes a particular distribution over replies, such as equal chance. Here your rival deliberately selects a reply. To find a score you can guarantee, look at the least favorable prize behind each door. Then choose the door with the better guarantee.',
      'Chess has the same alternating control over choices. We assume both players know the board and that a gain for one side is an equal loss for the other. Fix one player’s perspective. That player maximizes the score and the other minimizes it.',
    ],
    derivation: 'From one reply to an entire strategy',
    reasoning: [
      'At a leaf, the end of the tree we examined, use the exact outcome if the game ended. Otherwise use an evaluation. One step above a leaf, the player on turn selects the best available result for their side. That makes the whole subtree worth a single number to its parent.',
      'Work upward. Suppose a minimizing player can send us to either of two positions where we will move again. In the first we could choose between 2 and 8. In the second we could choose between 4 and 5. The rival compares 8 with 5 and gives us 5.',
      'At a fixed depth the guarantee holds for the scores at the leaves. Replacing an estimate with deeper play can change which branch wins. Always record the search depth alongside an evaluation.',
    ],
    formula: 'V(position) = max V(child) on our turn, min V(child) on theirs',
    application: 'Find the safe door',
    setup:
      'You pick a door, your rival chooses a pair of prizes behind it, and you take one prize. Passing not ours into each call switches who gets to choose. Predict which door you would prefer if the last prize rose from 3 to 8.',
    code: 'def value(node, ours=True):\n    if isinstance(node, int):\n        return node\n    choose = max if ours else min\n    return choose(value(child, not ours) for child in node)\n\ndoors = [[[2, 8], [4, 5]], [[6, 7], [-1, 3]]]\nprint([value(door, False) for door in doors])\nprint(value(doors))',
    output: '[5, 3]\n5',
    interpretation:
      'The two inner maxima behind the second door are 7 and 3. The rival forces 3. The first door guarantees 5. The code alternates who chooses while all the numbers still describe our prize.',
    exercise:
      'Replace the rival with a fair coin that selects the first or second branch. Which door has higher expected value?',
    solution:
      'We still choose the best prize within a branch. The first door now averages (8 + 5) ÷ 2 = 6.5. The second averages (7 + 3) ÷ 2 = 5. The chosen door stays the same, but the quantity being optimized changes.',
  },
  'alpha-beta': {
    goals: [
      'Recognize an upper or lower bound',
      'Explain why move order changes the work but preserves the root score',
    ],
    origin: 'How much evidence is enough?',
    foundations: [
      'A buyer can accept a guaranteed offer of $40 or enter a negotiation in which the seller picks the buyer’s payoff. The first possible payoff you discover is $25. How much time would you spend finding every other option available to the seller?',
      'The seller can already restrict the buyer to $25 or less. Discovering another option could lower that number further. For the original choice, this upper bound tells us everything we need. We can reject the negotiation while remaining uncertain about its exact value.',
      'At a maximizing node the direction reverses. Every option already examined establishes a lower bound because the player can always keep the best option seen so far. These two kinds of evidence travel down a search tree.',
    ],
    derivation: 'Why the search window can close',
    reasoning: [
      'Alpha records a score that the maximizing side can already obtain through an alternative. Beta records a score that the minimizing side can already enforce. At the root, before any evidence arrives, the window extends from negative to positive infinity.',
      'As a maximizing node receives results, raise alpha to the better of its old value and the new result. At a minimizing node, lower beta instead. When beta reaches or passes below alpha, the side choosing higher up has an alternative at least as good as this route.',
      'A cutoff can return a bound. Treating every such result as an exact score when saving work for a future search can corrupt later decisions. Label cached results as exact, upper or lower bounds.',
    ],
    formula: 'stop exploring siblings when β ≤ α',
    application: 'Measure how move order affects work',
    setup:
      'Each candidate move has three possible replies. The slice with step -1 reverses the candidate order while preserving the replies within each row. Guess which order will examine fewer replies.',
    code: 'def search(rows):\n    best, visits = float("-inf"), 0\n    for replies in rows:\n        worst = float("inf")\n        for score in replies:\n            visits += 1\n            worst = min(worst, score)\n            if worst <= best:\n                break\n        best = max(best, worst)\n    return best, visits\n\nmoves = [[8, 6, 9], [2, 7, 8], [4, 9, 5]]\nprint(search(moves), search(moves[::-1]))',
    output: '(6, 5) (6, 7)',
    interpretation:
      'Each row lists the replies to one move. Searching the strongest row first sets a benchmark of six. One reply from each remaining row is enough to dismiss it. Reversing the order requires two additional evaluations.',
    exercise:
      'If the first reply in a new row equals the best guaranteed score, can the search skip the rest?',
    solution:
      'Yes, if only the best score or one optimal move matters. The row cannot improve the maximum. If you need a list of every tied move, another reply could still lower that row, so investigate the tie before including it.',
  },
  cbam: {
    goals: ['Trace a feature through two gates', 'Identify a pattern two gates cannot express'],
    origin: 'Why the same edge means different things',
    foundations: [
      'A camera on a sorting line sees scratches, label borders and reflections. A filter trained to respond to sharp edges may light up on all three. How can the network keep the evidence near a dent while reducing the distraction from a printed label?',
      'Stack the filter responses like transparent sheets on a light table. One sheet is a channel. Each square on it records a response at one location. With C sheets of height H and width W, the stack contains C × H × W numbers. An attention gate is a multiplier derived from this particular stack.',
      'The Convolutional Block Attention Module, or CBAM, first assigns one multiplier to each sheet. It reads the adjusted stack again to assign one multiplier to each location. During training, the final prediction error travels back through both multiplications, teaching the gates which evidence helps the task.',
    ],
    derivation: 'What two multiplications buy you',
    reasoning: [
      'Call the original response F, its channel multiplier a and its location multiplier b. A response of 8 first becomes 8 × 0.75 = 6. A location gate of 0.5 then leaves 3. Swapping fixed multipliers gives the same product. Running the learned modules in reverse changes what each one sees.',
      'For 64 channels on a 16 by 16 grid, the two stages produce 64 + 256 = 320 multipliers instead of predicting 16,384 independent ones. These counts describe the gates produced on one image. The number of trainable weights depends on the networks producing them.',
      'The saving comes with a restriction. Within any one channel the same locations get the strongest multipliers as in every other channel. Each channel can still have its own peaks in the original responses.',
    ],
    formula: 'Adjusted response at (c, i, j) = F[c, i, j] × a[c] × b[i, j]',
    application: 'Inspect two features across a parcel',
    setup:
      'Each row records one feature at three spots on a parcel. The outer zip pairs each row with its channel gate, while the inner zip pairs each spot with its spatial gate. Raise the final spatial gate to 1 and predict which outputs will change.',
    code: 'sheets = [[8, 4, 2], [1, 6, 9]]\nchannel = [0.75, 0.25]\nposition = [0.5, 1.0, 0.2]\nfor sheet, a in zip(sheets, channel):\n    print([round(x*a*b, 2)\n           for x, b in zip(sheet, position)])',
    output: '[3.0, 3.0, 0.3]\n[0.12, 1.5, 0.45]',
    interpretation:
      'The last location contained the largest raw response. Two small multipliers nearly remove it. Inspect misses at the parcel edge before assuming the module helps. A bright gate alone tells you little about how much evidence reaches the next layer.',
    exercise:
      'Can these gates keep the left half brighter for texture and the right half brighter for color if both input sheets are uniformly 1?',
    solution:
      'No. Texture would require the left multiplier to exceed the right one. Color would require the opposite ordering. A positive channel multiplier preserves that ordering. A separate spatial map per channel could express both requests.',
  },
  unet: {
    goals: ['Trace the size of a skip connection', 'Find detail that pooling destroys'],
    origin: 'What survives when four pixels become one?',
    foundations: [
      'Segmenting an image means assigning a category to every pixel. Recognizing that a road crosses a satellite tile requires context. Drawing its exact boundary requires knowing where a narrow strip starts and stops. These demands pull an image model in different directions.',
      'An encoder gradually shrinks the grid. Max pooling replaces each patch with its largest value. A bright pixel in the upper left and one in the lower right can give exactly the same maximum. A decoder that only receives this number cannot tell the two inputs apart.',
      'The U-shaped network keeps a copy of a detailed feature map before each reduction. At the corresponding resolution on the return trip, a skip connection brings the copy alongside the decoder’s rough prediction. A learned filter can now use the road context to choose which fine edges matter.',
    ],
    derivation: 'Count what reaches the next filter',
    reasoning: [
      'Suppose a 24 by 24 grid has six encoder channels. A decoder arriving from a 12 by 12 grid doubles its height and width by repeating each value in a two by two square. If it started with ten channels, it still has ten.',
      'Concatenating means stacking the sheets at matching coordinates. Each location now has 6 + 10 = 16 numbers. A single output filter looking at a 3 by 3 neighborhood reads 9 × 16 = 144 inputs. It reuses those weights at every location, plus one bias.',
      'With odd input dimensions, pooling can drop a border. Doubling a grid of 11 gives 22, which cannot line up directly with a skip of width 23. Match sizes and verify that both grids refer to the same input coordinates.',
    ],
    formula: 'Weights including biases = output channels × (kernel area × joined channels + 1)',
    application: 'Recover a narrow road from a coarse decision',
    setup:
      'Each four-number list describes a tiny square of road imagery in reading order. The expression [coarse] * 4 repeats the strongest response in every corner. Move the 9 in the first patch to the second slot and predict where the mask will light up.',
    code: 'patches = [[9, 1, 1, 1], [1, 1, 1, 9]]\nfor skip in patches:\n    coarse = max(skip)\n    expanded = [coarse] * 4\n    mask = [int(c > 5 and s > 5)\n            for c, s in zip(expanded, skip)]\n    print(coarse, mask)',
    output: '9 [1, 0, 0, 0]\n9 [0, 0, 0, 1]',
    interpretation:
      'The two patches look identical after pooling. The saved detail places the road in different corners. This hand-written rule illustrates what information is available to a decoder. In a trained model a convolution learns how to combine the two streams.',
    exercise:
      'Replace the 3 by 3 filter with eight 1 by 1 output filters, each with a bias. How many parameters remain and what context do they use?',
    solution:
      'Each filter reads the 16 channels at one location and adds one bias. Eight filters require 8 × 17 = 136 parameters. They can combine information already encoded in the channels, but they cannot directly compare neighboring locations.',
  },
  'channel-attention': {
    goals: ['Calculate a channel gate from two summaries', 'Explain why a peak can mislead a detector'],
    origin: 'How much evidence fits into one number?',
    foundations: [
      'Imagine two audio spectrograms, pictures of energy across frequency and time. One contains a continuous whine. The other contains a brief click. A network might use separate feature maps to detect sustained tones and sudden changes. Which detector deserves more weight for this recording?',
      'Global average pooling adds every response in a map and divides by its area. A sustained signal contributes repeatedly. Global max pooling keeps only the strongest response, so a short event can survive even when the rest of the map is quiet. Each operation turns C maps into a list of C numbers.',
      'Both summaries lose location. Moving a click from the beginning to the end leaves them unchanged if the responses simply move with it. A channel gate can tell later layers to pay attention to clicks while the original feature map retains their timing.',
    ],
    derivation: 'Turn the summaries into a volume control',
    reasoning: [
      'In CBAM a small network reads each list using the same weights. A first linear layer combines channels into fewer numbers, a nonlinear step removes negative intermediate values, and a second layer returns one score per channel. Sharing the network lets either summary use the same learned relationships.',
      'Add the two scores for one channel. The result z can be any real number. The sigmoid converts z into a multiplier between zero and one. At z = 0 the multiplier is one half. At z = 2 it is about 0.88. Gates for different channels can all be high at once.',
      'For a transparent one-channel example, use the same score function g(x) = 0.5x − 2 on both summaries. Holding the mean fixed reveals how strongly a single peak can change the decision.',
    ],
    formula: 'Channel multiplier = 1 ÷ (1 + exp(−[g(mean) + g(max)]))',
    application: 'Compare a hum and a click of equal average strength',
    setup:
      'The two recordings contain four sound measurements each. The function exp computes the exponential in the sigmoid that converts z into a gate. Replace the click with [0, 0, 4, 4] and predict whether its gate will open further or close.',
    code: 'from math import exp\nfrom statistics import mean\ndef g(x):\n    return 0.5*x - 2\n\nfor track in [[2, 2, 2, 2], [0, 0, 0, 8]]:\n    z = g(mean(track)) + g(max(track))\n    print(mean(track), round(1/(1+exp(-z)), 3))',
    output: '2 0.119\n2 0.731',
    interpretation:
      'Both patterns have mean 2. The peak of 8 moves the second recording above a half-open gate. Before trusting this response for click detection, test recordings with microphone glitches. A single corrupted measurement could open the gate just as easily.',
    exercise:
      'Repeat the experiment with eight time bins and a single peak of 8. How does a longer window affect the gate?',
    solution:
      'Seven zeros bring the average down to 1. The two scores become −1.5 and 2, giving z = 0.5 and a multiplier near 0.622. A change in recording length has changed the weighting of the very same event.',
  },
  'spatial-attention': {
    goals: ['Build a map from channel summaries', 'Calculate the effect of neighboring pixels'],
    origin: 'Which locations deserve a closer look?',
    foundations: [
      'A camera reading a shipping label sees lettering, a barcode and textured cardboard. At one location many filters might respond weakly to paper grain. At another a single filter responds strongly to a barcode stripe. A useful location decision can draw on both types of evidence.',
      'Take a vertical slice through the feature stack at one coordinate. For responses 1, 2 and 9 the average is 4 and the maximum is 9. Repeat this calculation everywhere. You now have two full grids, regardless of how many channels were in the stack.',
      'Channel attention summarized each whole sheet. Spatial attention summarizes across sheets at every position. The distinction matters when two images contain the same features in different arrangements.',
    ],
    derivation: 'Why a neighborhood can reject a hot pixel',
    reasoning: [
      'A convolution moves one window over both summary grids. It multiplies each covered number by a learned weight and adds the products and a bias. The same pattern produces the same score when shifted within the image, away from the borders.',
      'A 7 by 7 window over two grids needs 2 × 49 = 98 weights plus one bias for a single output map. Padding each side with three zeros keeps the dimensions unchanged at stride one. At an edge, some of those inputs are always zero.',
      'For a smaller experiment, take one horizontal row of maxima. Let a score equal the average within three positions minus 3. Three adjacent sixes yield 3. A lone six between zeros yields −1. A sigmoid turns these scores into multipliers for all channels at the center.',
    ],
    formula: 'Spatial gate at a pixel = sigmoid(sum of weighted local summaries + bias)',
    application: 'Distinguish a stripe from isolated noise',
    setup:
      'Compare two rows of pixels with the same bright center. The slice starts at i−1 and stops just before i+2, taking the center pixel and both neighbors. Predict which row will give the center the stronger gate.',
    code: 'from math import exp\nfor row in [[0, 0, 6, 0, 0], [0, 6, 6, 6, 0]]:\n    gates = []\n    for i in range(1, len(row)-1):\n        score = sum(row[i-1:i+2])/3 - 3\n        gates.append(round(1/(1+exp(-score)), 2))\n    print(gates)',
    output: '[0.27, 0.27, 0.27]\n[0.73, 0.95, 0.73]',
    interpretation:
      'The center has identical raw strength in both rows. Neighbors explain the different gate values. This particular filter favors broad stripes and can erase a genuine one-pixel line. Check narrow and wide structures separately when choosing the resolution for attention.',
    exercise:
      'A continuous row of sixes reaches the image boundary. What multiplier does this rule give the first pixel with zero padding? What if padding copies the edge?',
    solution:
      'With zero padding the window is [0, 6, 6], so the score is 4 − 3 = 1 and the multiplier is about 0.73. Copying the edge restores a score of 3 and a multiplier near 0.95. The padding rule introduced the difference.',
  },
  'segmentation-training': {
    goals: ['Compute a soft overlap loss', 'Choose a threshold using validation masks'],
    origin: 'Why a blank mask can look successful',
    foundations: [
      'Suppose a drawing contains 100 ink pixels on a white background of 9,900 pixels. A model that paints everything white has 99% pixel accuracy and loses every stroke. To preserve ink we need to measure which foreground pixels were recovered and which blank pixels were accidentally painted.',
      'A segmentation network usually emits a score at each pixel. Applying a sigmoid yields a number p between zero and one. During training each target y is either one for ink or zero for paper. A hard cutoff would make tiny score changes invisible until they crossed the cutoff, leaving almost everywhere zero gradient.',
      'Binary cross-entropy gives each pixel a smooth penalty. For an ink pixel that penalty is −log(p). Raising p from 0.1 to 0.9 lowers it from about 2.30 to 0.11. A complementary loss measures the whole predicted shape at once.',
    ],
    derivation: 'Count partial overlap before drawing a boundary',
    reasoning: [
      'Multiply p by y at every location. Background targets contribute zero, while foreground targets retain their predicted strength. Add the products to measure soft intersection. Adding all p values gives the predicted foreground mass. Adding all y values gives the true area.',
      'If a perfect hard mask has five ink pixels, the intersection is five and the combined areas total ten. Doubling the intersection makes the score one. For probabilities [0.8, 0.4] and labels [1, 0], the score is 1.6 ÷ 2.2 ≈ 0.727. Minimize one minus this score.',
      'Two empty hard masks give zero divided by zero. Declare how those images are scored and report them separately. For training, adding a small positive constant to both numerator and denominator keeps this expression defined.',
    ],
    formula: 'Soft Dice loss = 1 − (2 × sum(p × y) + ε) ÷ (sum(p) + sum(y) + ε)',
    application: 'Test how much ink a threshold keeps',
    setup:
      'A scanner assigns each pixel an ink probability p, and y records the true marks. The expression int(x >= threshold) turns each decision into 1 for ink or 0 for paper. Try a cutoff of 0.45 and predict which strokes survive.',
    code: 'p = [0.9, 0.6, 0.45, 0.42, 0.1]\ny = [1, 0, 1, 1, 0]\nfor threshold in [0.4, 0.5, 0.7]:\n    mask = [int(x >= threshold) for x in p]\n    hits = sum(a*b for a,b in zip(mask, y))\n    print(threshold, round(2*hits/(sum(mask)+sum(y)), 3))',
    output: '0.4 0.857\n0.5 0.4\n0.7 0.5',
    interpretation:
      'At 0.4 every ink pixel survives, along with one false mark. At 0.5 two real strokes disappear while the false mark stays. Compare thresholds on complete validation pages, freeze the choice, then check unseen pages from different scanners.',
    exercise:
      'One page recovers all 100 true pixels. Another misses its only ink pixel. Neither has false marks. How do pooled Dice and average page Dice differ?',
    solution:
      'Pooling gives 200 ÷ 201, about 0.995. Each page separately scores 1 and 0, averaging 0.5. If every page needs readable markings, the page average makes a failure visible that the pooled result almost hides.',
  },
  recommender: {
    goals: ['Compute similarity from shared ratings', 'Recognize when a similarity is unreliable'],
    origin: 'How do you compare a generous reader with a strict one?',
    foundations: [
      'A book club wants suggestions from people who share your taste. One reader gives every book at least three stars. Another saves three stars for a favorite. Looking for identical scores can miss a strong agreement about which books deserve to be read.',
      'Build a table with one reader per row and one book per column. A blank cell means we lack a rating. Entering zero there would create an opinion the reader never expressed. To compare two readers, line up the columns they both filled in.',
      'Subtract a baseline from each rating. Here we use each reader’s average over the shared books. A positive result means this title did better than usual for that reader. The remaining list is a vector whose coordinates now express relative preference.',
    ],
    derivation: 'Measure agreement without rewarding bigger swings',
    reasoning: [
      'Multiply matching coordinates and add the products. This dot product rewards deviations with the same sign. For vectors [1, 0, −1] and [2, −1, −1] the contributions are 2, 0 and 1, giving 3.',
      'Doubling someone’s deviations would double this total without changing their direction. Divide by each vector’s length, the square root of the sum of its squared coordinates. The lengths here are √2 and √6. The centered cosine is 3 ÷ √12 ≈ 0.866. It ranges from −1 for opposite directions to 1 for identical directions.',
      'A constant rating produces zero length, so the direction is undefined. Two shared books with different ratings always produce a perfect positive or negative match after this centering. Check the number of shared titles before trusting an extreme score.',
    ],
    formula: 'Similarity = dot(a, b) ÷ (length(a) × length(b))',
    application: 'Find a reading partner with enough evidence',
    setup:
      'Four readers rated the same three books. In hypot(*a), the star passes each centered rating as a separate coordinate so hypot can measure the vector’s length. Predict what happens if a reader gives every book the same rating.',
    code: 'from math import hypot\nfrom statistics import mean\ndef center(row):\n    return [x - mean(row) for x in row]\n\na = center([5, 4, 3])\nfor row in [[5, 2, 2], [3, 3, 3], [1, 2, 3]]:\n    b = center(row)\n    norm = hypot(*a) * hypot(*b)\n    dot = sum(x*y for x,y in zip(a,b))\n    print(round(dot/norm, 3) if norm else "unknown")',
    output: '0.866\nunknown\n-1.0',
    interpretation:
      'The first reader is a plausible partner. The second gave no ordering to learn from. The third consistently reversed the order. A simple recommendation system could use positive matches only and offer popular titles when none has enough overlap.',
    exercise:
      'Two readers agree on their only two shared books. A third has similarity 0.8 across 20 books. Apply an evidence multiplier of n ÷ (n + 5) for n shared books. Who wins?',
    solution:
      'The perfect match falls to 2 ÷ 7 ≈ 0.286. The broader match gets 0.8 × 20 ÷ 25 = 0.64. The constant five controls skepticism about small samples. Compare choices using historical recommendations with their outcomes hidden.',
  },
  'neighbor-scores': {
    goals: ['Predict a rating from neighbor deviations', 'Handle disagreement and missing evidence'],
    origin: 'Translate a friend’s rating onto your own scale',
    foundations: [
      'You average four stars on a recipe app. A friend averages two and gives a new soup three. Three looks disappointing by your standards. By your friend’s standards the soup did unusually well. That one-star improvement is the useful signal to transfer.',
      'Start with a baseline for each cook, such as their mean across previously rated recipes. Subtract a neighbor’s baseline from their soup rating to obtain a residual. Adding an estimate of this residual to your own baseline converts the result back to your scale.',
      'Only cooks who have rated the soup can contribute. Their similarity to you should come from earlier shared recipes. In a replay, remove the rating being predicted before computing averages or choosing neighbors. Otherwise the answer can leak into the prediction.',
    ],
    derivation: 'Why the denominator matters',
    reasoning: [
      'Imagine two neighbors with deviations +2 and −1. Their positive similarity weights are 0.6 and 0.3. Multiplying and adding gives 1.2 − 0.3 = 0.9. Divide by the total weight 0.9 to get an average lift of one star.',
      'If both weights doubled, their relative influence would be unchanged. Normalizing cancels that common factor. It also creates a problem. A single weak match at 0.01 now has as much influence as a perfect match when each is alone.',
      'Add a fictional neighbor who predicts zero lift with weight λ. This adds nothing to the numerator and increases the denominator by λ. With λ = 0.9, the lift above falls to half a star. With many strong matches the extra weight matters less.',
    ],
    formula: 'Prediction = your baseline + sum(weight × residual) ÷ (sum(weights) + λ)',
    application: 'Decide how far to trust a soup recommendation',
    setup:
      'Compare three groups of cooks who might help you rate a soup. The loop reads each record as weight w, recipe rating r and usual rating b, so w*(r-b) measures that cook’s weighted lift. Raise the lone cook’s weight from 0.01 to 0.5 and estimate the new score.',
    code: 'base = 4\nfor neighbors in [[(0.6, 5, 3), (0.3, 2, 3)],\n                  [(0.01, 5, 3)], []]:\n    total = sum(w for w, r, b in neighbors)\n    lift = sum(w*(r-b) for w, r, b in neighbors)\n    score = base + lift/(total + 0.9)\n    print(round(score, 2))',
    output: '4.5\n4.02\n4.0',
    interpretation:
      'Each tuple holds similarity, rating and neighbor baseline. The weak match barely moves the score. An unrated recipe returns the baseline exactly. If many recipes tie there, use a separate discovery rule and mark those suggestions as having limited evidence.',
    exercise:
      'A cook with a baseline of 4.8 receives two equally weighted lifts of +1. With weights of one each and λ = 0.5, what should a five-star interface display?',
    solution:
      'The raw estimate is 4.8 + 2 ÷ 2.5 = 5.6. Cap the display at five stars. Keep the raw value for diagnosis. Frequent overshoots suggest the model fails to account for how little room enthusiastic cooks have above their average.',
  },
  ranking: {
    goals: ['Separate retrieval misses from ordering errors', 'Calculate hit rate and reciprocal rank'],
    origin: 'Why good scores can make a poor first screen',
    foundations: [
      'A music app can recommend ten songs, but only the first two appear before a listener scrolls. If a favorite moves from second to third, the estimated rating may have changed by just a hundredth of a star. The listener’s first screen has changed completely.',
      'Replay a recommendation using only activity before a cutoff. For each listener, hide the next eligible song they saved. This becomes the target. Remove songs the service could never have shown at that moment, such as unreleased tracks. Decide in advance whether repeats are eligible.',
      'Large systems usually retrieve a small set of candidates before ranking them. A ranker can reorder only those candidates. If the target is absent, the entire system misses. Inserting it by hand would hide a retrieval failure.',
    ],
    derivation: 'Turn positions into a score per listener',
    reasoning: [
      'Count positions from one. For a screen of K slots, a hit earns one if the target is present within those slots and zero otherwise. Averaging over listeners gives hit rate at K. First and last visible slots count equally.',
      'To reward earlier placement, give a target at rank r the value 1 ÷ r. A target outside the measured list earns zero. The mean of these values is mean reciprocal rank, or MRR. At K = 3, ranks one, three and missing produce two hits in three trials and MRR of (1 + ⅓ + 0) ÷ 3 ≈ 0.444.',
      'Both metrics depend on the competition. Finding a target among ten random songs is usually easier than finding it among a full catalog. Keep candidate rules fixed when comparing methods.',
    ],
    formula: 'MRR at K = sum of reciprocal ranks within K ÷ total trials',
    application: 'Compare two playlists on the same three listeners',
    setup:
      'Each two-letter string gives the songs shown to one listener. The index method starts counting at zero, so adding one makes the first song rank first. Swap EF to FE in the first playlist and predict which metric changes.',
    code: 'target = ["A", "D", "F"]\nfor lists in [["AB", "CD", "EF"], ["AB", "DC", "GH"]]:\n    ranks = [songs.index(t)+1 if t in songs else 0\n             for t,songs in zip(target, lists)]\n    hits = sum(r > 0 for r in ranks)\n    mrr = sum(1/r for r in ranks if r)/len(ranks)\n    print(ranks, hits, round(mrr, 3))',
    output: '[1, 2, 2] 3 0.667\n[1, 1, 0] 2 0.667',
    interpretation:
      'Identical MRR hides different outcomes. The first playlist reaches all three listeners on a two-slot screen. The second wins if only the first track automatically plays. Report both measures alongside the number of users evaluated.',
    exercise:
      'For 100 listeners the retriever supplies 80 targets. The ranker places 60 of those within the first two slots. What is the best possible hit rate without changing retrieval?',
    solution:
      'The current end-to-end rate is 60 ÷ 100 = 60%. Conditional on retrieval the ranker succeeds 60 ÷ 80 = 75% of the time. Even perfect ordering can reach only 80%, so a goal above that requires a change to retrieval.',
  },
  'anomaly-detection': {
    goals: [
      'Construct a score from healthy readings',
      'Distinguish a rare observation from a confirmed fault',
    ],
    origin: 'What counts as ordinary for this motor?',
    foundations: [
      'Start with a log of minutes when the machine was known to be healthy. A motor warming up behaves differently from one at full speed. If the goal is to spot trouble while running, build the reference group from running minutes. Keep separate runs for checking the detector.',
      'Suppose healthy temperatures average 60 degrees with a standard deviation of 4 degrees. Subtract 60 to find the departure from normal. Divide by 4 to measure it in units of ordinary variation. The result is called a z-score. A temperature of 64 gives +1. A vibration reading one standard deviation below its own average gives −1.',
      'Standardizing puts the two sensors on a common scale. The sign still matters. Two sensors rising together can mean extra work. Sensors pulling apart might indicate a loose mounting or a bad reading.',
    ],
    derivation: 'Measure a disagreement directly',
    reasoning: [
      'Let h and v be the standardized readings. If the sensors usually move together, the difference h − v should stay near zero. For (+1, +1) the difference vanishes. For (+1, −1) it reaches two units. A rule inspecting only the size of each individual reading treats these two cases identically.',
      'Measure how much this difference normally fluctuates. Suppose it has mean zero and standard deviation 0.5 in the healthy log. The second pair is then 2 ÷ 0.5 = 4 typical spreads from agreement. Taking an absolute value treats disagreement in either direction symmetrically.',
      'This detector has a blind spot. A simultaneous rise to (+6, +6) still scores zero. Retain a second check for joint extremes. In the next chapter we will combine both directions in one distance.',
    ],
    formula: 'Disagreement score = |h − v| ÷ healthy standard deviation of (h − v)',
    application: 'Calibrate a disagreement detector',
    setup:
      'Use five healthy motor readings to set a reference for sensor disagreement. The function stdev estimates the usual spread of the gaps, and abs removes the direction of a new gap. Predict whether a pair of equally extreme readings will trigger a flag.',
    code: 'from statistics import stdev\nhealthy_gaps = [-0.5, 0, 0.5, 0.5, -0.5]\nspread = stdev(healthy_gaps)\nfor heat, vibration in [(1, 1), (1, -1), (6, 6)]:\n    score = abs(heat - vibration) / spread\n    print((heat, vibration), score, score > 3)',
    output: '(1, 1) 0.0 False\n(1, -1) 4.0 True\n(6, 6) 0.0 False',
    interpretation:
      'Only the opposing pair crosses this illustrative cutoff. Five healthy minutes are enough to check the arithmetic. For deployment, replay long independent runs, count investigations per shift and inspect verified incidents that never crossed the cutoff.',
    exercise:
      'The healthy log always shows h equal to v. What happens to the score when the next pair differs by 0.01?',
    solution:
      'The healthy spread is zero. Division fails. Check whether one column was copied from the other. If both sensors are real, use a tolerance tied to measurement precision or collect more representative runs before assigning a score.',
  },
  mahalanobis: {
    goals: [
      'Derive the spreads along two rotated axes',
      'Explain why correlation changes the distance to a reading',
    ],
    origin: 'How wide is the healthy band?',
    foundations: [
      'Imagine two arrows on your graph. One points diagonally up and right. The other points down and right. Each arrow steps one unit horizontally and one vertically, so each has length √2 by Pythagoras. Divide by √2 to make each a unit ruler.',
      'For standardized heat h and vibration v, the coordinate along the rising arrow is (h + v) ÷ √2. Across the band it is (h − v) ÷ √2. These are dot products with the two rulers. Squaring and adding the coordinates gives h² + v² because the cross terms cancel. Rotation alone preserves distance.',
      'To account for the cloud’s shape we need a typical width along each ruler. Correlation ρ measures how strongly the standardized readings move together. For these centered, unit-variance readings it equals the average product h × v, using population averages.',
    ],
    derivation: 'Where the factors 1 + ρ and 1 − ρ come from',
    reasoning: [
      'Square the first coordinate. The result is (h² + 2hv + v²) ÷ 2. Average over healthy readings. Each squared sensor averages one and the middle term averages 2ρ. The result is (1 + 2ρ + 1) ÷ 2 = 1 + ρ. The second coordinate has a minus sign in the middle, giving 1 − ρ.',
      'These averages are variances because both coordinates have zero mean. Divide each coordinate by the square root of its variance to give both directions unit spread. This rescaling after rotation is called whitening. Ordinary distance in the whitened space is Mahalanobis distance.',
      'Call the rotated coordinates u and w. Squaring the distance removes the square roots from both denominators. With no correlation, both denominators become one and ordinary distance returns.',
    ],
    formula: 'D² = u² ÷ (1 + ρ) + w² ÷ (1 − ρ)',
    application: 'Stress-test the same two readings',
    setup:
      'Compare two sensor pairs as the motor’s usual correlation changes. The inner loop tests both pairs at each value of rho, and sqrt turns the sum of squared scaled coordinates into a distance. Add -0.5 to the correlation list and predict which pair scores higher.',
    code: 'from math import sqrt\nfor rho in [0, 0.9, 0.99]:\n    for h, v in [(1, 1), (1, -1)]:\n        u = (h + v) / sqrt(2)\n        w = (h - v) / sqrt(2)\n        d = sqrt(u*u/(1+rho) + w*w/(1-rho))\n        print(rho, (h, v), round(d, 2))',
    output:
      '0 (1, 1) 1.41\n0 (1, -1) 1.41\n0.9 (1, 1) 1.03\n0.9 (1, -1) 4.47\n0.99 (1, 1) 1.0\n0.99 (1, -1) 14.14',
    interpretation:
      'Near perfect correlation, even a tiny error in the estimated width can swing the score. One practical safeguard is to add a small positive amount to each variance. Compare several choices on held-out healthy runs and confirmed faults.',
    exercise: 'What happens to the two scores if the sensors have correlation −0.9?',
    solution:
      'The denominators swap. Moving together becomes unusual, so (+1, +1) scores √20 ≈ 4.47. Opposing readings now follow the long axis and (+1, −1) scores about 1.03.',
  },
  'alert-policy': {
    goals: [
      'Derive a cost threshold from two possible actions',
      'Check whether a policy fits a review budget',
    ],
    origin: 'What would a perfect probability tell us?',
    foundations: [
      'Imagine 100 machine events assigned a fault probability of 20%. If the probabilities are well calibrated, roughly 20 of those events will be faults over repeated batches. A distance of 4.47 from a healthy center tells us how unusual a reading is. Converting that distance to a fault probability requires additional evidence from labeled events.',
      'Consider two choices. Investigating a healthy event wastes $5. Skipping a real fault costs $30. Set the costs of correct decisions to zero for this exercise. Real inspections can have a cost even when they uncover a fault, so write down all four outcomes for your own case.',
      'Investigating all 100 events would waste about $400 on the 80 healthy ones. Ignoring all 100 would leave about $600 in missed faults. Although most of these events are healthy, investigation has the lower expected bill.',
    ],
    derivation: 'Find the point where the two actions tie',
    reasoning: [
      'Let p denote the chance of a fault. An investigation costs $5 with probability 1 − p. Its expected cost is 5 × (1 − p). Skipping costs $30 with probability p, giving 30p. Compare these two averages for the same event.',
      'At equality, 5 − 5p = 30p. Add 5p to both sides and divide by 35. The tie occurs at p = 5 ÷ 35, about 14.3%. Above it, investigating is cheaper. Raising the cost of a missed fault lowers this threshold.',
      'If the team has limited time, compute the expected saving from each investigation. With equally long, independent cases, take the largest positive savings until the queue fills. Several readings from one incident may need only one visit. Group them before counting savings.',
    ],
    formula: 'Expected saving per inspection = 30p − 5(1 − p)',
    application: 'Build a two-slot review queue',
    setup:
      'A technician can investigate only two events today. Sorting the pairs with reverse=True puts the largest savings first, and the final slice keeps two entries. Raise A’s fault probability to 0.4 and predict which event leaves the queue.',
    code: 'events = {"A": .10, "B": .20, "C": .50, "D": .30}\nqueue = []\nfor name, p in events.items():\n    saving = 30*p - 5*(1-p)\n    if saving > 0:\n        queue.append((saving, name))\nfor saving, name in sorted(queue, reverse=True)[:2]:\n    print(name, round(saving, 2))',
    output: 'C 12.5\nD 5.5',
    interpretation:
      'The two inspections save an expected $18 relative to doing nothing. Event B would save another $2 if time allowed. Cutting the queue to two slots has a measurable opportunity cost. Track realized outcomes, including a sample of cases below the cutoff, to check calibration.',
    exercise:
      'A new review team charges $3 for every inspection, in addition to the $5 cost of a false alarm. How does the threshold change?',
    solution:
      'Investigation now costs 3 + 5(1 − p) on average. Set this equal to 30p. The new threshold is 8 ÷ 35 ≈ 22.9%. B at 20% no longer justifies a visit even with an empty queue.',
  },
}
