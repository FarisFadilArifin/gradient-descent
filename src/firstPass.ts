type Walkthrough = {
  frames: [string, string, string, string]
  idea: string
  code: string
  output: string
  edit: string
}
// The captions also apply after changing the interactive inputs. Python starts at the illustrated defaults.
export const firstPass: Record<string, Walkthrough> = {
  framing: {
    frames: [
      'Start with all 10,000 visits. Each visit counts once.',
      'Follow the 32 in every 100 visits that reach checkout.',
      'Of those 32, about 19 end in a sale. That’s roughly 60% of 32.',
      'What if 40 in every 100 visits reach checkout? Now 24 end in a sale.',
    ],
    idea: 'Count the 1,920 visits that ended in a sale. Divide by 3,200 checkout visits and you get 60%. Divide by all 10,000 visits and you get 19.2%. The number you divide by is the denominator.',
    code: `visits = 10000
checkouts = 3200
sales = 1920
print(100 * sales / checkouts)
print(100 * sales / visits)`,
    output: '60.0\n19.2',
    edit: 'Keep 60% completion. Try 4,000 checkouts and 2,400 sales. Which rate stays the same?',
  },
  python: {
    frames: [
      'Find the two copies of order A. Did the customer pay twice?',
      'Count the order IDs. Four messages describe three orders.',
      'Order B uses cents. Divide by 100 before adding its price to A.',
      'We can account for $20 so far. Order C still needs a price.',
    ],
    idea: 'A receipt is a message about a sale. A retry sends the same message again. Check that both copies agree before keeping one. A blank price means we still have a question. A zero means the item was free.',
    code: `receipts = [("A", 1200), ("A", 1200), ("B", 800), ("C", None)]
orders = {}
for order_id, price in receipts:
    if order_id in orders and orders[order_id] != price:
        raise ValueError("Check both prices for " + order_id)
    orders[order_id] = price
known = [p for p in orders.values() if p is not None]
print(sum(known) / 100, len(orders) - len(known))`,
    output: '20.0 1',
    edit: 'The output gives dollars and missing prices. Change None to 0. Which number changes?',
  },
  sql: {
    frames: [
      'The $30 belongs to the whole order. Find the order ID.',
      'Match the first item to that order. The price comes along.',
      'The second item brings another copy of the same $30.',
      'Count the order once. The two items still cost $30 together.',
    ],
    idea: 'A join makes a row for each match. With two items, you get two rows carrying the full order price. Add the prices only after you have one row per order. Two different orders can have the same price.',
    code: `import sqlite3
db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE orders (id, total)")
db.execute("INSERT INTO orders VALUES (1, 30)")
db.execute("CREATE TABLE items (id, item)")
db.execute("INSERT INTO items VALUES (1, 'a'), (1, 'b')")
query = "SELECT SUM(total) FROM orders JOIN items USING (id)"
print(db.execute(query).fetchone()[0])`,
    output: '60',
    edit: "Add (1, 'c') to the item list in the second INSERT. How many copies of $30 get added now?",
  },
  exploration: {
    frames: [
      'The first three trips take 10, 12 and 14 minutes.',
      'Now add a single trip that took 84 minutes.',
      'Share all 120 minutes equally. That gives a mean of 30.',
      'Look at the middle pair instead. Halfway between 12 and 14 is 13.',
    ],
    idea: 'The mean shares out every minute, including the long delay. The median uses the middle of the sorted list. Use the mean to plan total driver time. Use the median to describe the middle trip.',
    code: `from statistics import mean, median
minutes = [10, 12, 14, 84]
print(mean(minutes), median(minutes))`,
    output: '30 13.0',
    edit: 'Double the longest trip. Which estimate stays at 13?',
  },
  vectors: {
    frames: [
      'Read the pair in order. Quality is 3 and cost is 4.',
      'Each quality point adds 2. Three of them add 6.',
      'Each cost point takes away 1. Four take away 4.',
      'Add the two contributions. The product scores 2.',
    ],
    idea: 'A vector is an ordered list. Match each measurement to its weight, multiply the pairs and add. That’s a dot product. Stack products in rows and put one set of weights in each column. You get one score per product for each set of weights.',
    code: `quality, cost = 3, 4
score = quality * 2 + cost * (-1)
print(score)`,
    output: '2',
    edit: 'Change the price penalty from −1 to −2. Can you predict the new score?',
  },
  calculus: {
    frames: [
      'At $2 you sell eight tickets. That brings in $16.',
      'At $4 a small price rise still brings in more money.',
      'At $5 the extra money per ticket just balances the lost sales.',
      'At $6 you sell four tickets. Revenue has started to fall.',
    ],
    idea: 'Each dollar added to the price costs one sale in this example. Near $4, a small price rise helps. Near $6 it hurts. The slope tells us how fast revenue is changing right here. At the peak the slope is zero.',
    code: `for price in [2, 4, 5, 6]:
    tickets = 10 - price
    print(price, price * tickets)`,
    output: '2 16\n4 24\n5 25\n6 24',
    edit: 'Add 4.9 and 5.1 to the list. Which price earns more?',
  },
  pca: {
    frames: [
      'The usual pair is (3, 2). Today the sensors read (5, 4).',
      'Take away the usual values. Both sensors rose by 2.',
      'Follow the diagonal. One distance now describes both changes.',
      'Start at the usual pair and move that distance. You get (5, 4) back.',
    ],
    idea: 'Each dot is a pair of readings. Picture a line through the middle of the dots. We store how far along it each dot falls. PCA picks the direction that keeps the most spread. The sideways gap is the detail we lose.',
    code: `from math import sqrt
rise = (5 - 3, 4 - 2)
distance = sum(rise) / sqrt(2)
step = distance / sqrt(2)
print(round(distance, 2), round(3 + step, 2), round(2 + step, 2))`,
    output: '2.83 5.0 4.0',
    edit: 'Change today’s first reading from 5 to 6. Can the diagonal still recover both readings exactly?',
  },
  'gradient-descent': {
    frames: [
      'Start at 2. The height of the curve is 2 squared, or 4.',
      'The first step jumps over zero. Look how much lower it lands.',
      'The next step crosses back. The gap to zero shrinks again.',
      'Compare the heights of the landing points. Each move costs less.',
    ],
    idea: 'The gradient points uphill. We step the other way, then measure again. In a large network there can be millions of directions. Here we can see two. For the next experiment, hold the second weight at zero. Along that white line, the loss is just the first weight squared.',
    code: `weight = 2
rate = 0.8
for step in range(3):
    weight -= rate * 2 * weight
    print(round(weight, 3), round(weight**2, 3))`,
    output: '-1.2 1.44\n0.72 0.518\n-0.432 0.187',
    edit: 'The columns are weight and loss. Try rate = 1. Which column stops changing?',
  },
  bayes: {
    frames: [
      'Only 100 parts in the batch are faulty.',
      'The scanner spots 95 of those faults.',
      'Now look at the 9,900 good parts. Even 5% gives 495 false alarms.',
      'Among the 590 red lights, just 95 point to real faults.',
    ],
    idea: 'The scanner catches most faulty parts. But good parts are much more common. To judge one alarm, start with the pile of flagged parts and ask how many are faulty. That reverses the question the 95% answered.',
    code: `caught = 100 * 0.95
false_alarms = 9900 * 0.05
print(round(100 * caught / (caught + false_alarms), 1))`,
    output: '16.1',
    edit: 'Try 1,000 faulty and 9,000 good parts. Keep the scanner settings fixed.',
  },
  sampling: {
    frames: [
      'Imagine repeating a poll of 25 people. The answers can vary a lot.',
      'Ask four times as many people. The typical variation halves.',
      'At 400 people the estimate usually lands closer to the true share.',
      'Compare the widths. How many more people did it take to halve the spread again?',
    ],
    idea: 'Different samples include different people. The typical spread of the estimates across repeated polls is called the standard error. For independent responses it shrinks with the square root of the sample size. Halving it takes four times as many people.',
    code: `from math import sqrt
for people in [25, 100, 400, 1600]:
    print(people, 100 * sqrt(0.5 * 0.5 / people))`,
    output: '25 10.0\n100 5.0\n400 2.5\n1600 1.25',
    edit: 'The second number is in percentage points. Add 6,400 people to the list.',
  },
  hypotheses: {
    frames: [
      'The new route saved two minutes on average.',
      'Repeated comparisons typically vary by about 0.8 minutes here.',
      'The saving is 2.5 times that typical variation.',
      'Check both ends of the curve. Either route could look faster by chance.',
    ],
    idea: 'Imagine the routes are equally fast. A gap this large in either direction would be unusual under our assumptions. Now ask a different question. If a real saving exists, how often will our test detect it? That chance is called power.',
    code: `from math import erfc, sqrt
saving = 2
typical_variation = 0.8
z = saving / typical_variation
print(z, round(erfc(abs(z) / sqrt(2)), 4))`,
    output: '2.5 0.0124',
    edit: 'The last number counts both tails of a normal curve. Double the typical variation and watch that probability.',
  },
  experiments: {
    frames: [
      'With the old checkout, 200 of 2,000 people bought something.',
      'With the new one, 240 of 2,000 did.',
      'That’s two more purchases per hundred people.',
      'The range of plausible gains still includes gains too small to pay for the change.',
    ],
    idea: 'Assign people to either checkout by chance and keep them in their original group. The purchase rate went from 10% to 12%. That’s a gain of two percentage points. Whether the gain will cover costs depends on how precise our estimate is.',
    code: `old = 200 / 2000
new = 240 / 2000
print(round(100 * (new - old), 2))`,
    output: '2.0',
    edit: 'Try 220 instead of 240. How many extra purchases per hundred remain?',
  },
  causality: {
    frames: [
      'Look at who got a coupon. Most were already loyal customers.',
      'The group without coupons has many more new customers.',
      'Give both groups the same mix of new and loyal customers.',
      'Now compare the rates. The apparent advantage has disappeared.',
    ],
    idea: 'People who already shop here often buy more. If they also get more coupons, loyalty can explain the gap. Compare groups with the same mix of prior loyalty. Other differences could still matter.',
    code: `def purchases(loyal_share):
    return 100 * (loyal_share * 0.30 + (1 - loyal_share) * 0.10)
for share in [0.8, 0.2, 0.5]:
    print(round(purchases(share)))`,
    output: '26\n14\n20',
    edit: 'The two groups have the same rates within each type of shopper. Give both groups a loyal share of 0.5.',
  },
  'linear-regression': {
    frames: [
      'Find the apartment with 50 square meters.',
      'Each square meter adds $22. That accounts for $1,100.',
      'The line starts at $300. Add that to get the predicted rent.',
      'The listing sits $100 above the line. That gap is the error.',
    ],
    idea: 'The line makes the same trade every time. Ten extra square meters add $220, wherever you start. The fixed $300 sets the height of the line. It cancels out when you compare two apartments.',
    code: `area = 50
rent = 300 + 22 * area
print(rent, 1500 - rent)`,
    output: '1400 100',
    edit: 'The second number is the gap to the listing. Try an area of 60. Which side of the line is the listing on now?',
  },
  'logistic-regression': {
    frames: [
      'The camera measures redness. We turn that reading into a score.',
      'The S-shaped curve turns the score into a chance of being an apple.',
      'The chance is over half. At this cutoff, choose apple.',
      'Now require 70% certainty. The fruit and the estimate stayed the same.',
    ],
    idea: 'The model estimates a chance. We choose how much evidence to require before acting. Moving the cutoff can change the decision even when the model still says 62%. This cutoff is called a threshold.',
    code: `from math import exp
chance = 1 / (1 + exp(-0.49))
for cutoff in [0.5, 0.7]:
    print("apple" if chance >= cutoff else "orange")`,
    output: 'apple\norange',
    edit: 'Add a cutoff of 0.6. Which label will it give?',
  },
  trees: {
    frames: [
      'Four of ten customers cancel. See how mixed the group is.',
      'Ask who stopped using the service. Three of those four cancel.',
      'Of the six who stayed active, only one cancels.',
      'Both groups are now easier to predict. How much did the split help?',
    ],
    idea: 'A good question separates customers with different outcomes. To measure how mixed a group is, draw two customers at random, putting the first back. The chance their outcomes differ is called Gini impurity. If everyone cancels, that chance is zero.',
    code: `def mixture(cancel, total):
    p = cancel / total
    return 2 * p * (1 - p)
for group in [(4, 10), (3, 4), (1, 6)]:
    print(round(mixture(*group), 3))`,
    output: '0.48\n0.375\n0.278',
    edit: 'Try a group where all four cancel. How much uncertainty is left?',
  },
  'gradient-boosting': {
    frames: [
      'Start with the usual forecast. This hour needs 20 more orders.',
      'The first tree suggests adding 16. We take half that step.',
      'The next tree starts from the smaller mistake that remains.',
      'Each tree gets a fresh problem. Look at the gap to 50.',
    ],
    idea: 'A tree learns to predict the part the current forecast missed. That leftover is the residual. We add a fraction of the correction and work out what is left again. A small step gives the next tree a chance to adjust.',
    code: `forecast = 30
for correction in [16, 10, 6]:
    forecast += 0.5 * correction
    print(forecast, 50 - forecast)`,
    output: '38.0 12.0\n43.0 7.0\n46.0 4.0',
    edit: 'Each line gives the forecast and the remaining gap. Take the full correction each time and look for an overshoot.',
  },
  overfitting: {
    frames: [
      'A straight line misses the busy lunch hour.',
      'One bend helps the model follow the usual rush.',
      'More bends follow smaller details. Check the error on a different day.',
      'Which curve made the smallest mistakes on orders it hadn’t seen?',
    ],
    idea: 'A model can learn a regular lunch rush and a one-off crowd just as easily. Check each curve on days you kept out of training. If the fit improves on yesterday’s data while the errors grow on new days, that’s overfitting.',
    code: `errors = {1: 18, 2: 6, 5: 9}
best = min(errors, key=errors.get)
print(best, errors[best])`,
    output: '2 6',
    edit: 'The keys describe how much the curve can bend. Change the error for 5 to 4. Which curve wins now?',
  },
  regularization: {
    frames: [
      'Both rules start with the same weight. Follow the edge marked 3.',
      'L1 counts the edge once. Three units cost 3.',
      'L2 counts the whole square. Three rows of three cost 9.',
      'Half the length leaves just a quarter of the area.',
    ],
    idea: 'Cut the weight from 3 to 1.5. The blue length halves, but the green area falls from 9 to 2.25. That’s why L2 puts so much pressure on large weights. Near zero, L1 still charges the same amount for every extra unit, so it can switch a weak clue off.',
    code: `for weight in [3, 1.5]:
    print(abs(weight), weight**2)`,
    output: '3 9\n1.5 2.25',
    edit: 'Try a weight of −0.5. Which penalty is larger for a small weight?',
  },
  'hyperparameter-search': {
    frames: [
      'Start with a slow learning rate and a shallow tree.',
      'Change only the learning rate. Did the error fall?',
      'Go back to the first rate and try a deeper tree.',
      'Now you’ve tried every pair. Look for the smallest error.',
    ],
    idea: 'A grid pairs every setting in one list with every setting in the other. Two rates and two depths make four runs, but you only tried two rates. Compare candidates on the same validation examples. Save fresh test data for the winner.',
    code: `rates = [0.001, 0.01]
depths = [2, 4]
runs = [(r, d) for r in rates for d in depths]
print(len(runs), len(rates))`,
    output: '4 2',
    edit: 'Add a third depth. How many runs do you need now? How many different rates do you try?',
  },
  evaluation: {
    frames: [
      'The team can review 25 cases. This rule flags 24.',
      'Eight alarms waste $5 each.',
      'Three missed problems cost $30 each.',
      'Add the two costs. Which kind of mistake accounts for more?',
    ],
    idea: 'Changing the cutoff trades one kind of mistake for another. Try different cutoffs on examples set aside for choosing the rule. That’s your validation data. Check both the cost and the number of cases the team can handle.',
    code: `false_alarms = 8
missed = 3
print(5 * false_alarms + 30 * missed)`,
    output: '130',
    edit: 'Spend three extra reviews on false alarms and prevent one miss. Does that save money?',
  },
  'neural-networks': {
    frames: [
      'The camera reports a redness of 0.8. Follow that number.',
      'A weight of 2 doubles the reading.',
      'Subtract 0.5. Let only positive amounts through.',
      'Turn the result into a chance of being an apple.',
    ],
    idea: 'A neuron takes a reading, changes its size and shifts it. A rule then decides what passes on. The number it sends forward is its activation. Test a different fruit and that number can change while the learned weights stay fixed.',
    code: `from math import exp
redness = 0.8
signal = max(0, 2 * redness - 0.5)
print(round(1 / (1 + exp(-signal)), 2))`,
    output: '0.75',
    edit: 'Lower redness to 0.2. Which calculation stops the signal going below zero?',
  },
  activations: {
    frames: [
      'Start on the flat part of the line. The output is zero.',
      'Move closer to zero. The output still hasn’t changed.',
      'Cross zero. The signal now gets through.',
      'On this side, each extra unit of input adds one unit of output.',
    ],
    idea: 'This bend is called ReLU. On the flat side, a tiny change in the input has no effect on the output. A signal traveling backward through that part gets multiplied by zero. On the rising side it passes through unchanged.',
    code: `for signal in [-3, -1, 1, 3]:
    print(signal, max(0, signal))`,
    output: '-3 0\n-1 0\n1 1\n3 3',
    edit: 'Try −2 and −1.99. Does any part of that small change reach the output?',
  },
  backpropagation: {
    frames: [
      'Double the weight of 3. The model guesses 6 instead of 4.',
      'Measure how far the guess missed. Squaring makes either direction costly.',
      'Work backward. Each small change in the weight counts twice here.',
      'Lower the weight a little. Would the new prediction be closer to 4?',
    ],
    idea: 'The gradient tells us how much the loss changes when we nudge a weight. Here a larger weight makes the mistake worse. Multiply the gradient by the learning rate and subtract that amount. Backpropagation finds the gradient by following each calculation in reverse.',
    code: `weight = 3
error = 2 * weight - 4
gradient = error * 2
print(gradient, weight - 0.1 * gradient)`,
    output: '4 2.6',
    edit: 'Replace the target 4 with 8. Which direction should the weight move now?',
  },
  optimizers: {
    frames: [
      'Start with no memory of earlier slopes.',
      'Keep one tenth of the new slope.',
      'A second positive slope strengthens the same signal.',
      'Now the slope changes sign. Does the running average turn too?',
    ],
    idea: 'A moving average gives recent slopes a voice in the next step. One unusual example has less influence. Averaging several independent examples in the same step also reduces random noise. A larger batch helps with noise, but it can still share the same bias.',
    code: `average = 0
for slope in [4, 4, -1]:
    average = 0.9 * average + 0.1 * slope
    print(round(average, 3))`,
    output: '0.4\n0.76\n0.584',
    edit: 'Replace the last slope with −10. Is that enough to turn the average negative?',
  },
  convolution: {
    frames: [
      'Look at the bright column on the right of this small square.',
      'The filter compares the right side with the left.',
      'Each row is brighter on the right. Each adds one.',
      'All three rows agree. The result is a strong edge signal.',
    ],
    idea: 'The butterfly has 60 columns. The filter needs a pixel on each side of its center, so it fits in 58 places across. The same rule turns 40 rows into 38. Each spot in the smaller picture shows one comparison. Reusing the same nine weights at every spot is the key idea behind a convolutional layer.',
    code: `row = [0, 0, 1]
difference = row[2] - row[0]
print(3 * difference)`,
    output: '3',
    edit: 'Mirror all three identical rows by setting row to [1, 0, 0]. What does the sign tell you?',
  },
  'word-vectors': {
    frames: [
      'Start at the arrow for the search word “ocean.”',
      'Look at how closely the book points in the same direction.',
      'Compare its score with the other book’s score.',
      'A stronger match makes the correct book less of a surprise.',
    ],
    idea: 'The model gives each phrase a list of numbers called an embedding. A higher match score makes that book more likely to win. If both books tie, each gets half the probability. The right book needs a bigger score, so its loss slope is 0.5 minus 1.',
    code: `from math import exp
score = 2
other = 1
share = exp(score) / (exp(score) + exp(other))
print(round(share, 3), round(share - 1, 3))`,
    output: '0.731 -0.269',
    edit: 'Set score to 1. Look at the chance of a match and the slope for the right book.',
  },
  recurrent: {
    frames: [
      'The first hour brings a sudden rush. Watch the number the model saves.',
      'No new rush arrives, but part of the old signal is still here.',
      'The model carries the last number forward again.',
      'Look at how much of the first hour is left.',
    ],
    idea: 'A recurrent network keeps a running memory called its state. Each hour it mixes the new reading with some of the old state. The tanh function keeps the result between −1 and 1. Set the old state’s weight to zero and only the new reading matters.',
    code: `from math import tanh
memory = 0
for rush in [1, 0, 0, 0]:
    memory = tanh(0.8 * memory + rush)
    print(round(memory, 3))`,
    output: '0.762\n0.544\n0.409\n0.316',
    edit: 'Replace 0.8 with 0. What does the second hour remember?',
  },
  lstm: {
    frames: [
      'Follow one stored number. It represents part of an earlier message.',
      'The forget gate decides how much of that number survives.',
      'The input gate decides how much new information to add.',
      'The output gate controls what we see. The memory can stay inside.',
    ],
    idea: 'Think of three decisions. What do we keep? What do we add? What do we show? An LSTM can keep the store’s closing date while making little use of it today. Closing the output gate hides that memory without deleting it.',
    code: `from math import tanh
memory = 0.85 * 0.8 + 0.25 * 0.4
shown = 0.75 * tanh(memory)
print(round(memory, 2), round(shown, 2))`,
    output: '0.78 0.49',
    edit: 'Replace 0.75 with 0. Which of the two numbers stays the same?',
  },
  'audio-convolution': {
    frames: [
      'Read three sound samples. Compare the last with the first.',
      'Move one place to the right. The sound rises more sharply here.',
      'The ends are almost level now.',
      'A negative result means the signal fell across this window.',
    ],
    idea: 'A filter can listen for a change instead of a loud sound. This one subtracts the first sample from the third. Slide it by one sample each time. With six samples, four complete windows fit.',
    code: `sound = [0, 0.1, 0.2, 0.6, 0.3, 0]
for i in range(len(sound) - 2):
    print(round(sound[i + 2] - sound[i], 1))`,
    output: '0.2\n0.5\n0.1\n-0.6',
    edit: 'Add 1 to every sample. Does the filter notice the overall shift?',
  },
  autoencoders: {
    frames: [
      'Compare the readings from the two sensors.',
      'Keep just one number, their average.',
      'Give that number back to both sensors.',
      'The marks show the original readings. How far off are the rebuilt levels?',
    ],
    idea: 'An encoder squeezes the readings into a short code. A decoder tries to recover them. Here it copies their average twice. The error measures disagreement. Two equally strange readings can agree perfectly and produce zero error.',
    code: `a, b = 4, 6
code = (a + b) / 2
error = ((a - code)**2 + (b - code)**2) / 2
print(code, error)`,
    output: '5.0 1.0',
    edit: 'Try 50 and 50. Why might this detector miss a fault?',
  },
  variational: {
    frames: [
      'Start at the center of the curve. It marks a typical version.',
      'Choose a small random change. Its sign sets the direction.',
      'Scale the change by the spread and add it to the center.',
      'Use that number to rebuild the sound. Watch the loudness.',
    ],
    idea: 'The encoder gives us a range of possible codes. Its center and spread describe the whole curve. Drawing a different point changes the sound. The KL penalty compares the whole curve with a reference curve, so changing the draw alone leaves that penalty alone.',
    code: `center, spread = 1, 0.5
draw = 1
code = center + spread * draw
print(code, 0.5 * code)`,
    output: '1.5 0.75',
    edit: 'Try draw = −1. See how the code and loudness change around the same center.',
  },
  diffusion: {
    frames: [
      'Watch the lit window. Its brightness starts at 0.8. Keep the original on the left for comparison.',
      'Mix in a known amount of noise.',
      'Move the noise estimate. A guess of 0.5 cancels the noise in the window.',
      'Divide by 0.8 to undo the scaling. How close are we to the original?',
    ],
    idea: 'We know exactly which noise we added, so we can score the guess. Subtract too much noise and the restored value comes out too low. The same arithmetic works for one sound sample or one pixel.',
    code: `noisy = 0.8 * 0.8 + 0.6 * 0.5
guess = 0.3
restored = (noisy - 0.6 * guess) / 0.8
print(round(noisy, 2), round(restored, 2))`,
    output: '0.94 0.95',
    edit: 'Try guessing 0.5, then 0.7. Which guess restores the original 0.8?',
  },
  'graph-networks': {
    frames: [
      'Start with A’s own reading.',
      'Follow the routes from B and C. Both send a number to A.',
      'Take the average of their messages.',
      'Combine A’s reading with the neighbors’ average.',
    ],
    idea: 'In a graph, a connection decides who can send a message. Taking the mean treats B and C equally. Swapping their readings leaves A unchanged. If a delay starts two stops away, it takes two rounds of messages to reach A.',
    code: `a, b, c = 2, 6, 4
nearby = (b + c) / 2
print(nearby, 0.5 * a + 0.5 * nearby)`,
    output: '5.0 3.5',
    edit: 'Swap 6 and 4. Then raise only B. Which change reaches A?',
  },
  contrastive: {
    frames: [
      'Start with the first recording. Its numbers set the reference.',
      'Compare it with another speaker saying the same word.',
      'Now compare it with a different word.',
      'Watch how the gap between the scores changes the chance of a match.',
    ],
    idea: 'A higher score means the recordings sound more alike to the model. A setting called temperature controls how strongly it favors the higher score. Lowering it makes a lead count more. A tie stays a tie because both scores change by the same amount.',
    code: `from math import exp
temperature = 0.5
a = exp(0.8 / temperature)
b = exp(0.2 / temperature)
print(round(a / (a + b), 3))`,
    output: '0.769',
    edit: 'Set both scores to 0.8 and lower the temperature. Can either recording win?',
  },
  'policy-gradient': {
    frames: [
      'The robot starts equally likely to turn left or right. It picks left.',
      'Compare the points it got with the points it expected.',
      'Raise the score for left if it did better than expected.',
      'Look at the new chance of turning left.',
    ],
    idea: 'The robot learns a policy, a rule for choosing actions. It compares the reward with a reference value called a baseline. Earning three points is good if it expected one. If it expected five, the same reward makes that turn less likely next time.',
    code: `from math import exp
reward, expected = 3, 1
score = 0.4 * (reward - expected) * 0.5
print(round(1 / (1 + exp(-score)), 3))`,
    output: '0.599',
    edit: 'Change expected to 5. Is left still more likely than right?',
  },
  attention: {
    frames: [
      'Start at “felt.” What would help you guess the next word?',
      'Compare the paths back to the two earlier clues.',
      'The stronger match gets a larger share of attention.',
      'Each clue sends a number. Add the two messages after weighting them.',
    ],
    idea: 'The question from “felt” is its query. Each earlier word has a key for matching and a value to send back. The match sets the size of the share. When predicting the next word, the model blocks all paths to future words. This is a causal mask.',
    code: `from math import exp
fire = exp(2) / (exp(2) + exp(0))
message = fire * 1 + (1 - fire) * (-1)
print(round(fire, 2), round(message, 2))`,
    output: '0.88 0.76',
    edit: 'Give both clues a value of 1. Does the attention share change? Does the message?',
  },
  'attention-in-context': {
    frames: [
      'Cover the verb “melted.” Could either noun fit?',
      'Uncover the verb. Ice now looks like a strong match.',
      'Compare the score for the cup.',
      'The higher score gives ice a larger share of the message.',
    ],
    idea: 'Reading the whole sentence lets us use the final verb. Predicting the next word gives us less information. In either case, a match score decides how much to listen. The value is the actual information each word sends.',
    code: `from math import exp
ice = 3
cup = 1
print(round(exp(ice) / (exp(ice) + exp(cup)), 2))`,
    output: '0.88',
    edit: 'Swap the two scores to model a clue like “shattered.” Which noun gets more attention?',
  },
  retrieval: {
    frames: [
      'Start with the customer’s question. What facts would settle it?',
      'The first passage gives one useful fact.',
      'The next passage uses similar words but adds no evidence.',
      'The third supplies the other fact. Can the assistant use both?',
    ],
    idea: 'Retrieval gathers passages that might answer a question. Generation uses them to write the answer. If a passage gives the correct deadline and the reply gets it wrong, inspect how the model used the evidence. Finding a passage is only the first step.',
    code: `useful = [1, 0, 1]
for count in [1, 2, 3]:
    found = sum(useful[:count])
    print(count, round(found / count, 2), found / 2)`,
    output: '1 1.0 0.5\n2 0.5 0.5\n3 0.67 1.0',
    edit: 'The columns show passages read, share useful and share of facts found. Move the last passage to second place.',
  },
  clustering: {
    frames: [
      'Start with two typical spending amounts, 2 and 8.',
      'A shopper who spent 4 is closer to 2. Put them in that group.',
      'Move the first marker to the average of its group.',
      'Move the other marker too. Would anyone now switch groups?',
    ],
    idea: 'K-means repeats two moves. Give each shopper to the nearest center, then move each center to its group’s average. Adding centers can make the fit look better. One center per shopper gives zero error and tells us very little about groups.',
    code: `from statistics import mean
amounts = [2, 4, 9]
left = [x for x in amounts if abs(x-2) < abs(x-8)]
right = [x for x in amounts if x not in left]
print(mean(left), mean(right))`,
    output: '3 9',
    edit: 'Add a shopper who spent 3. Does the left center move? Try a shopper who spent 1 instead.',
  },
  forecast: {
    frames: [
      'Last Monday the bakery sold 80. Use that as one guess.',
      'Sunday is more recent. It suggests only 50.',
      'Now uncover Monday’s sales. Which guess landed closer?',
      'Compare how far each guess missed, regardless of direction.',
    ],
    idea: 'A recent number can come from a very different day of the week. Make each forecast using only what the baker knew on Sunday. An average that includes Monday’s sales gives the model a peek at the answer. That’s called leakage.',
    code: `actual = 76
for guess in [80, 50]:
    print(abs(actual - guess))`,
    output: '4\n26',
    edit: 'Try actual = 60. Which rule would you prefer on that day?',
  },
  pipelines: {
    frames: [
      'During training, 20 in every 100 visits came from phones.',
      'Check a small first release. The share is close to 20%.',
      'After a week, more of the visits come from phones.',
      'By week two the mix looks very different. What would you check first?',
    ],
    idea: 'First check how the data arrived. A tracking change could make visits look different overnight. If the change is real, compare mistakes on phones and computers separately. A model can make more mistakes overall even if it performs just as well within each group.',
    code: `usual = 20
for mobile_share in [22, 30, 45]:
    print(mobile_share - usual)`,
    output: '2\n10\n25',
    edit: 'These are differences in percentage points. What if the usual share had been 30%?',
  },
  decisions: {
    frames: [
      'Count only the customers who stayed because we called.',
      'We pay for every call, including ones that made no difference.',
      'Subtract the cost of calling from what the extra customers are worth.',
      'What if only four customers stayed because of the calls?',
    ],
    idea: 'A good decision depends on the extra customers we keep and the cost of reaching them. Show what you expect and what happens if fewer people respond. A small trial can limit the loss while you learn which estimate is closer.',
    code: `for extra in [10, 4]:
    print(extra * 50 - 100 * 3)`,
    output: '200\n-100',
    edit: 'Try six extra customers. Is the campaign paying for itself?',
  },
  'chess-engine': {
    frames: [
      'Find the white rook between its king and the black rook.',
      'Imagine sliding the white rook one square to the right.',
      'Follow the open column from the black rook down to the king.',
      'Put the white rook back. The king is safe again.',
    ],
    idea: 'A piece can follow its own movement rules and still leave its king under attack. To test a move, play it temporarily, check the king and undo the move. This rook is pinned because it shields the king.',
    code: `for rook in ["e2", "f2"]:
    blocks_file = rook[0] == "e"
    print(rook, blocks_file)`,
    output: 'e2 True\nf2 False',
    edit: 'This check covers only the two pictured squares. Try e3. Does it still block the same file?',
  },
  'chess-evaluation': {
    frames: [
      'A queen is worth about nine pawns. A rook is worth five.',
      'White takes the rook. Count the five gained so far.',
      'Black takes the queen in return. Count the nine lost.',
      'Compare the board before and after both moves.',
    ],
    idea: 'From White’s side the exchange costs four pawns. From Black’s side it gains four. A search called negamax always scores from the side about to play. If a score is written from White’s view and Black is to play, reverse its sign.',
    code: `rook, queen = 5, 9
white = rook - queen
print(white, -white)`,
    output: '-4 4',
    edit: 'Replace the queen with a bishop worth 3. Who benefits now?',
  },
  minimax: {
    frames: [
      'Read every score from White’s side. Higher is better for White.',
      'Look at Black’s replies to the capture. Black can choose −4.',
      'Now inspect the quiet move. Even Black’s best reply leaves White at +1.',
      'Choose between the two results White can guarantee.',
    ],
    idea: 'Black gets to choose a reply. For each move, keep the lowest score Black can force. White then takes the higher of those two scores. This alternating choice of minimum and maximum gives minimax its name.',
    code: `capture = [5, -4]
quiet = [1, 2]
print(min(capture), min(quiet))
print(max(min(capture), min(quiet)))`,
    output: '-4 1\n1',
    edit: 'Add another +5 reply to the capture. Would a careful opponent pick it?',
  },
  'alpha-beta': {
    frames: [
      'Start with no guaranteed score for White.',
      'The first move guarantees 3, even against Black’s best reply.',
      'Black can hold the next move to 2 or less.',
      'The missing reply cannot rescue this move. Skip it.',
    ],
    idea: 'White can already get 3. Black has shown one way to hold the other move to at most 2. Exploring that move further can only keep or lower its guaranteed score. Skipping the remaining replies saves work while preserving the best score.',
    code: `best = min(3, 5)
reply = 2
print(best, reply <= best)`,
    output: '3 True',
    edit: 'True means it is safe to skip the remaining reply. Change 2 to 4. Do we have enough evidence now?',
  },
  cbam: {
    frames: [
      'Find the round part before looking at the model’s guess.',
      'Bright spots show where one pattern was detected.',
      'Switch maps. Different patterns stand out in the same image.',
      'Cover part of the object. Which pixels change in the prediction?',
    ],
    idea: 'An image classifier can answer “Is the part here?” Segmentation asks that question at every pixel. CBAM helps choose which patterns to emphasize and where to look. For four 32 by 32 images we need four grids, each with one score per pixel.',
    code: `images, channels = 4, 1
width = height = 32
print(width * height, images * channels * width * height)`,
    output: '1024 4096',
    edit: 'The first count is for one mask. Double the width and height. How many scores will all four masks need?',
  },
  unet: {
    frames: [
      'Look for the outline of the part on the full grid.',
      'A smaller grid makes the shape easier to see but blurs its edges.',
      'Bring back the large grid and add the detailed maps saved earlier.',
      'Check where the predicted shape overlaps the real part.',
    ],
    idea: 'Copying one number into four cells cannot tell us which cell used to hold an edge. U-Net keeps a shortcut to the earlier detailed maps. The decoder gets eight enlarged maps and four saved maps, so it can use all twelve clues at each pixel.',
    code: `coarse = [[1, 0], [0, 0]]
for row in coarse:
    enlarged = [x for x in row for _ in range(2)]
    print(enlarged)
    print(enlarged)`,
    output: '[1, 1, 0, 0]\n[1, 1, 0, 0]\n[0, 0, 0, 0]\n[0, 0, 0, 0]',
    edit: 'Move the 1 to the other column. Can this code light up just one pixel?',
  },
  'channel-attention': {
    frames: [
      'Find the brightest spot in this map.',
      'Compare the strongest reading with the average.',
      'Both clues help choose one weight for the entire map.',
      'Every spot gets multiplied by that same weight.',
    ],
    idea: 'A channel is a map of one kind of clue. Its average tells us how widespread the clue is. Its peak tells us how strong it gets. Both summaries use the same small network. Count its weights once. Going from 8 inputs to 2 outputs uses 16 weights and 2 biases. Going back uses 16 weights and 8 biases.',
    code: `from math import exp
cells = [0, 0, 2, 6]
average = sum(cells) / len(cells)
gate = 1 / (1 + exp(-(0.2 + 0.8)))
print(average, max(cells), round(max(cells) * gate, 2))`,
    output: '2.0 6 4.39',
    edit: 'Here 0.2 and 0.8 are the two fixed contributions. Change the second to 0 and watch what reaches the peak.',
  },
  'spatial-attention': {
    frames: [
      'Switch between the eight maps of the same image.',
      'First check which patterns are strong across the picture.',
      'A single weight changes the strength of each map.',
      'Now look at one location. All its maps share the same location weight.',
    ],
    idea: 'At each pixel, read all eight channels. Keep their average and their largest value. This reduces the channel count while keeping the grid intact. Looking at nearby pixels then helps decide how much that location should count.',
    code: `pixel = [2, 2, 2, 2, 2, 2, 2, 6]
print(sum(pixel) / len(pixel), max(pixel))`,
    output: '2.5 6',
    edit: 'Change the last 6 to a 2. Which summary changes more?',
  },
  'segmentation-training': {
    frames: [
      'The true shape covers 50 pixels.',
      'The model marks 40 pixels as part of the object.',
      'Only 30 belong to both shapes. Find the extra and missing pixels.',
      'The Dice score rewards the overlap. Perfect agreement gives 1.',
    ],
    idea: 'A mostly empty picture makes guessing background look good. Dice looks at the overlap of the two shapes. To test whether attention helps, train both versions on the same split with the same training settings. Compare their scores on the same unseen images.',
    code: `actual, marked, shared = 50, 40, 30
print(round(2 * shared / (actual + marked), 3))`,
    output: '0.667',
    edit: 'Try marking no pixels. Set both marked and shared to zero. What score does a blank prediction get?',
  },
  recommender: {
    frames: [
      'The first viewer averages four stars. Compare each film with four.',
      'The other viewer averages three. Compare each film with three.',
      'Both viewers liked the first film more than usual.',
      'Their patterns line up even though the star ratings differ.',
    ],
    idea: 'Subtract each viewer’s usual rating from their scores. Now we can compare which films they liked more or less than usual. A blank means we have no rating. Entering a zero for an unseen film would pull the average down.',
    code: `for ratings in [[5, 3], [4, 2]]:
    usual = sum(ratings) / len(ratings)
    print([r - usual for r in ratings])`,
    output: '[1.0, -1.0]\n[1.0, -1.0]',
    edit: 'Add a zero to one viewer’s list. How does treating a missing rating as a real score change the pattern?',
  },
  'neighbor-scores': {
    frames: [
      'Start with your usual rating of three stars.',
      'Your closer match liked the movie more than usual. Add 0.8 stars.',
      'The other friend liked it less. Take away 0.2.',
      'Look at where the combined estimate lands.',
    ],
    idea: 'We borrow each friend’s surprise, the difference between this rating and their usual rating. The closer match counts four times as much. Together they lift our guess by 0.6 stars above your usual three.',
    code: `usual = 3
a, b = 0.8, 0.2
print(usual + (a * 1 + b * -1) / (a + b))`,
    output: '3.6',
    edit: 'Give both friends the same weight. What happens when their opinions cancel?',
  },
  ranking: {
    frames: [
      'Hide a film the viewer loved. Can the system find it again?',
      'Look at just the first recommendation. Is the favorite there?',
      'Now show two choices. The favorite appears.',
      'Give more credit for finding a favorite sooner.',
    ],
    idea: 'If the first useful film is second, give the list half a point. Third place gets one third. This is reciprocal rank. If nothing useful appears in the visible list, give it zero. Average across viewers, including those who saw no hit.',
    code: `films = ["B", "C", "A"]
place = films.index("C") + 1
print(place, round(1 / place, 3))`,
    output: '2 0.5',
    edit: 'Move C to the end. Python counts from zero, so we add one to get its place.',
  },
  'anomaly-detection': {
    frames: [
      'The motor is a little warmer than usual.',
      'It also shakes a little less than usual.',
      'Check the numbers separately. Neither looks extreme.',
      'Now compare the pair with readings from healthy motors.',
    ],
    idea: 'Healthy motors in this example usually shake more as they warm up. A warm, quiet motor breaks that pattern. Learn the usual levels and how they move together from healthy readings so faults do not define what counts as normal.',
    code: `from math import sqrt
heat, vibration = 1, -1
print(round(sqrt(heat**2 + vibration**2), 2))`,
    output: '1.41',
    edit: 'Flip the vibration reading to +1. Does this distance notice that the two signals now agree?',
  },
  mahalanobis: {
    frames: [
      'Start with one reading above normal and the other below.',
      'Add them. The two changes cancel.',
      'Subtract them. Now their disagreement stands out.',
      'Check how rare that disagreement is for healthy motors.',
    ],
    idea: 'The cloud of healthy readings stretches along one direction. Changes along that band are common. A much smaller step across it may be rare. Mahalanobis distance measures each step against the usual spread in its direction.',
    code: `from math import sqrt
correlation = 0.9
across = (1 - (-1)) / sqrt(2)
print(round(across / sqrt(1 - correlation), 2))`,
    output: '4.47',
    edit: 'Set correlation to 0. Do the same readings still look as unusual?',
  },
  'alert-policy': {
    frames: [
      'A low cutoff catches faults but triggers many unnecessary visits.',
      'The middle cutoff trades a few misses for fewer false alarms.',
      'A high cutoff avoids wasted visits. What do the misses cost?',
      'Keep the chosen cutoff fixed and check it on new readings.',
    ],
    idea: 'Multiply each kind of mistake by what it costs. Add both bills, then choose a cutoff using validation data. Check the result on fresh readings. A good cutoff can change if repairs become more expensive or technicians have less time.',
    code: `for false, missed in [(12, 1), (4, 2), (0, 4)]:
    print(false * 5 + missed * 30)`,
    output: '90\n80\n120',
    edit: 'Raise the cost of a miss to $60. Does the same cutoff still win?',
  },
}
