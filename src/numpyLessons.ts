import { numpyTopics, numpyStages, numpyStage } from './numpyPathInfo.ts'
import { digitDataLessons } from './digitDataLessons.ts'
import { digitMathLessons } from './digitMathLessons.ts'
import { digitProjectLessons } from './digitProjectLessons.ts'
import {
  classifierChecks,
  projectGuide,
  rebuildStarter,
  rebuildTask,
  reportCheck,
} from './digitChecks.ts'

export type NumpyLesson = {
  idea: string
  example: string
  explain: string
  deeper?: string
  task: string
  starter: string
  hint: string
  solution: string
  tests: string
  takeaway: string
}
const inputs = `import numpy as np

# Each row is one pair of switches. Y holds the target for each row.
X = np.array([[0., 0.], [0., 1.], [1., 0.], [1., 1.]])
Y = np.array([[0.], [1.], [1.], [0.]])`

const parameters = `# Each column of W feeds one hidden neuron.
W = np.array([[1.5, -0.5], [-0.5, 1.5]])
b = np.array([-0.5, -0.5])
V = np.array([[0.5], [0.5]])
c = np.array([0.])`
const model = inputs + '\n\n' + parameters
const forward = `def forward(X, W, b, V, c):
    Z = X @ W + b
    H = np.maximum(0, Z)
    S = H @ V + c
    return Z, H, S`
const predictions = model + '\n\n' + forward + '\n\nZ, H, S = forward(X, W, b, V, c)'
const reverse = `def backward(X, Y, Z, H, S, V):
    D = (S - Y) / len(X)
    dV = H.T @ D
    dc = D.sum(axis=0)
    G = (D @ V.T) * (Z > 0)
    dW = X.T @ G
    db = G.sum(axis=0)
    return dW, db, dV, dc`
const functions = forward + '\n\n' + reverse
const loop = `def train(X, Y, W, b, V, c, steps, rate):
    for i in range(steps):
        Z, H, S = forward(X, W, b, V, c)
        dW, db, dV, dc = backward(X, Y, Z, H, S, V)
        W = W - rate * dW
        b = b - rate * db
        V = V - rate * dV
        c = c - rate * dc
    return W, b, V, c`
const report = `W, b, V, c = train(X, Y, W, b, V, c, 50, 0.5)
Z, H, S = forward(X, W, b, V, c)
print("Scores", S.ravel().round(4))
print("Classes", (S >= 0.5).astype(int).ravel())
print("Mean loss", np.mean((S - Y)**2) / 2)`
export const numpyExample = [model, functions, loop, report].join('\n\n')
const project =
  inputs.replace('[[0.], [1.], [1.], [0.]]', '[[1.], [0.], [0.], [1.]]') +
  '\n\n' +
  parameters
    .replace('[[0.5], [0.5]]', '[[-0.5], [-0.5]]')
    .replace('c = np.array([0.])', 'c = np.array([1.])')
const completedProject = [project, functions, loop, report].join('\n\n')

// Use a second, asymmetric batch to catch transposition, scaling and hard-coded answers.
const fixture = `tx = np.array([[1.,0.],[0.,1.],[1.,1.]])
ty = np.array([[0.],[1.],[1.]])
tw = np.array([[1.2,-0.7,0.4],[0.4,0.6,-0.9]])
tb = np.array([-0.1,0.2,0.25])
tv = np.array([[0.4],[-0.7],[0.3]])
tc = np.array([0.12])
tz = tx @ tw + tb
th = np.maximum(0,tz)
ts = th @ tv + tc`
const testForward = `az, ah, a = forward(tx,tw,tb,tv,tc)
assert np.shape(az)==tz.shape and np.allclose(az,tz), "Check X @ W + b. Each column of W is one neuron."
assert np.shape(ah)==th.shape and np.allclose(ah,th), "Apply ReLU to each hidden total."
assert np.shape(a)==ts.shape and np.allclose(a,ts), "The last layer needs a column of scores and an output bias."`
const testBack = `td = (ts-ty)/len(tx)
tg = (td @ tv.T) * (tz>0)
got = backward(tx,ty,tz,th,ts,tv)
expected = (tx.T @ tg, tg.sum(axis=0), th.T @ td, td.sum(axis=0))
for name, value, target in zip(["W","b","V","c"],got,expected,strict=True):
    assert np.shape(value)==target.shape, f"Check the shape of the gradient for {name}. It must match its parameter."
    assert np.allclose(value,target), f"Recheck the gradient for {name}. Average once over the batch and use the original weights."`
const testTrain = `original = (tw,tb,tv,tc)
for count, rate in [(0,0.2),(1,0.23),(3,0.1)]:
    ref = original
    for _ in range(count):
        zz,hh,ss = forward(tx,*ref)
        grads = backward(tx,ty,zz,hh,ss,ref[2])
        ref = tuple(p-rate*g for p,g in zip(ref,grads))
    trial = train(tx,ty,*(p.copy() for p in original),count,rate)
    for name, value, expected_value in zip(["W","b","V","c"],trial,ref,strict=True):
        assert np.shape(value)==expected_value.shape and np.allclose(value,expected_value), f"Check the {name} update with {count} steps. Recompute the gradients each time."`
const task = (code: string, ...fill: string[]) => {
  let i = 0
  return { starter: code, solution: code.replace(/\.\.\./g, () => fill[i++]) }
}
export const numpyLessons: NumpyLesson[] = [
  {
    idea: 'A digit recognizer learns by nudging numbers up or down. What if a number drops below zero? Imagine a thermometer that reads 2 degrees. The temperature drops by 3 degrees. Count down one step at a time. After 1 and 0 comes −1, one degree below zero.',
    example: 'Start at 2. Move left 3 steps.\n2 → 1 → 0 → −1\n2 + (−3) = 2 − 3 = −1',
    explain:
      'Zero separates positive numbers on the right from negative numbers on the left. Adding a positive number moves right. Adding a negative number moves left.\n\nPython is a language for giving the computer instructions. Read print(2 + (-3)) as “show the result of 2 plus negative 3.” Use the minus key to type the negative sign.\n\nMultiplication counts equal groups. Python writes three groups of 2 as 3 * 2, meaning 2 + 2 + 2. It multiplies before it adds or subtracts.',
    task: 'Start with three groups of 2, then take away 4. Replace only the three dots inside print(...) with your calculation. Keep both parentheses. Predict the answer, then run the code to see what Python prints.',
    ...task(`print(...)`, '3 * 2 + (-4)'),
    hint: 'Write 3 * 2 first. Then add (-4) or subtract 4. Python multiplies before it adds or subtracts.',
    tests: `assert _out.strip() in ("2","2.0"), "Three groups of two make six. Now move four steps left."`,
    takeaway:
      'Three groups gave you 6. Moving four steps left brought you to 2. Next you’ll split a total into equal parts.',
  },
  {
    idea: 'Share one pizza equally between two people. Each gets half. In Python, the slash means divide, so 1 / 2 gives 0.5. The fraction 1/2 and the decimal 0.5 both mean half.\n\nAn average, also called a mean, shares a total equally. Add the numbers, then divide by how many there are. What happens if one guess is too low and the other is too high?',
    example:
      'Average of 2 and 4\n(2 + 4) / 2 = 6 / 2 = 3\n\nTwo guesses miss by −2 and +2.\nAverage miss     (−2 + 2) / 2 = 0\nAverage square    (4 + 4) / 2 = 4',
    explain:
      'An error of −2 means the guess was 2 too low. An error of +2 means it was 2 too high. Their average is zero even though both guesses missed.\n\nTo keep both mistakes visible, square each error first. The raised ² means multiply the number by itself. Two negatives multiply to a positive, so (-2) * (-2) gives 4. In Python, write (-2)**2. The parentheses include the minus sign in the number you square.',
    task: 'Now the misses are −2 and +4. Replace the dots with the average of their squares. Put parentheses around the sum so Python adds both squares before dividing.',
    ...task(`print(...)`, '((-2)**2 + 4**2) / 2'),
    hint: 'Use (-2)**2 for the first square and 4**2 for the second. Add those results inside a pair of parentheses, then write / 2.',
    tests: `try:
    assert float(_out.strip()) == 10, "Square each miss first. Add 4 and 16, then divide the total by 2."
except ValueError:
    raise AssertionError("Keep one print call and put the whole calculation inside it so it displays one number.")`,
    takeaway:
      'A miss twice as large contributed four times as much. The two squares were 4 and 16, so the average was 10. Python may show this as 10.0, which means the same number.',
  },
  {
    idea: 'A program is a list of instructions. Python follows these lines from top to bottom. A variable gives a value a name. Read price = 3 as “store 3 under the name price.” Python works out the right side of = before saving it under the name on the left.',
    example: 'price = 3\ncount = 2\ntotal = price * count  # 3 * 2\nprint(total)           # displays 6',
    explain:
      'Python ignores the notes after #. These are comments for you. A name must match exactly. Python treats price and Price as different names.\n\nLet’s name a guess (prediction) and the answer we wanted (target). The error is prediction minus target. A guess of 3 when the answer is 5 gives 3 − 5 = −2. The minus sign tells us the guess was too low.',
    task: 'Replace the dots with a subtraction using the names prediction and target. Run the program. Then change just the 3 to 9 and run it again. Which result tells you the guess was too high?',
    ...task(
      `prediction = 3
target = 5
error = ...
print(error)`,
      'prediction - target',
    ),
    hint: 'Use the exact names from the first two lines. Put prediction before the minus sign and target after it.',
    tests: `assert error == prediction-target, "Subtract the target from the prediction, in that order."`,
    takeaway:
      'With a target of 5, guessing 3 gives −2, guessing 9 gives +4 and guessing 5 gives 0. Python prints a positive 4 without the plus sign.',
  },
  {
    idea: 'A function is a rule you can name and reuse. The line starting with def defines a function called double. The x in parentheses names its input. The colon ends the first line. The four spaces before return show that this instruction belongs to double.',
    example:
      'def double(x):\n    return 2 * x\n\nprint(double(3))  # displays 6\nprint(double(5))  # displays 10',
    explain:
      'Read print(double(3)) from the inside out. Calling double(3) sets x to 3. The word return sends 6 back. Now print has a number to display. You can also save the result with answer = double(3) and use it later.\n\nA function can take two inputs separated by a comma. In squared_error(3, 5), the first number becomes guess and the second becomes target. The underscore joins two words into one name.',
    task: 'Replace the dots after return with a rule that subtracts target from guess and squares the result. Keep the indentation. Predict both printed answers before you run it.',
    ...task(
      `def squared_error(guess, target):
    return ...

print(squared_error(3, 5))
print(squared_error(6, 3))`,
      '(guess - target)**2',
    ),
    hint: 'For the first call, 3 − 5 gives −2 and squaring gives 4. Use the names in place of 3 and 5. Enclose the subtraction in parentheses before **2.',
    tests: `assert all(squared_error(a,b)==(a-b)**2 for a,b in [(3,5),(6,3),(-2,0.5),(2,2)]), "Check the subtraction and the square. Return the number instead of printing inside the function."`,
    takeaway:
      'The same rule gave 4 for the first pair and 9 for the second. A neural network will make many guesses. You can measure each mistake with one rule.',
  },
  {
    idea: 'We’ll build a network that sees two switches, A and B, and guesses whether a lamp should light. Use 0 for off and 1 for on. The Python list [0, 1] records A off and B on. Square brackets hold the list, and commas separate its values.',
    example:
      'import numpy as np\nX = np.array([[0, 1], [1, 0], [1, 1]])\nprint(X.shape)  # (3, 2)\nprint(X[1, 0])  # 1\nprint(X[:, 0])  # [0 1 1]',
    explain:
      'NumPy is a collection of tools for working with numbers. The import line gives it the short name np. The dot in np.array selects its array tool. The outer brackets hold all three pairs. Each inner pair becomes a row across a table called a matrix. Each switch gets a column down. X.shape gives (rows, columns).\n\nAfter a name, brackets select what to read. Positions start at 0. X[1] gives the second row, [1, 0]. X[1, 0] reads just its first entry. A colon in the row position means every row.',
    task: 'The example reads switch A with X[:, 0]. Replace the dots to read switch B from all three rows. Check the printed values against the second number in each pair.',
    ...task(
      `import numpy as np

X = np.array([[0, 1], [1, 0], [1, 1]])
print(X.shape)
second = ...
print(second)`,
      'X[:, 1]',
    ),
    hint: 'Keep the uppercase X and the colon before the comma. Count the columns from zero. A is column 0, so B is column 1.',
    tests: `assert np.array_equal(second,[1,0,1]), "Read down column 1. Use a colon before the comma to keep all three rows."`,
    takeaway:
      'The table has shape (3, 2). Switch B goes on, off, on. NumPy prints those three values together as [1 0 1], with spaces between them.',
  },
  {
    idea: 'A neuron is a small calculation that combines inputs into one number. Take one pair of switches, [1, 0]. We’ll give each switch a number called a weight. For this example we chose 1.5 for A and −0.5 for B. Later the network will adjust its own weights. Multiplying by 1 keeps a weight and multiplying by 0 removes its contribution.',
    example:
      'Switch A      1 × 1.5    = 1.5\nSwitch B      0 × (−0.5) = 0\nWeighted sum  1.5 + 0    = 1.5\nAdd the bias  1.5 − 0.5  = 1',
    explain:
      'A vector is an ordered list of numbers. Here x holds the switches and w holds their weights in the same order. The × sign means multiply. In NumPy, x * w multiplies matching entries and gives two results, [1.5, 0]. The dot product x @ w adds those results into one number, 1.5.\n\nA bias is a starting amount you add once, even if both switches are off. Here the bias is −0.5. Adding it brings the total down to 1.',
    task: 'Complete total using x, w, @ and bias. The last line passes −0.5 as the bias. In Python, 1. and 0. mean 1.0 and 0.0. After your first run, try swapping the switch values in x.',
    ...task(
      `import numpy as np

def total(x, w, bias):
    return ...

x = np.array([1., 0.])
w = np.array([1.5, -0.5])
print(total(x, w, -0.5))`,
      'x @ w + bias',
    ),
    hint: 'Write x @ w to get the weighted sum. Add the name bias to that result. The test will try several different weights and biases.',
    tests: `for xx,ww,bb in [([1,0],[1.5,-0.5],-0.5),([2,1],[3,-4],0.25),([0,0],[1,1],-1)]:
    value=total(np.array(xx),np.array(ww),bb)
    assert np.shape(value)==() and np.isclose(value,np.dot(xx,ww)+bb), "Return one number. Add the products before adding the bias."`,
    takeaway:
      'With only A on, the total is 1. With only B on, it is −0.5 + (−0.5) = −1. With both off, only the bias remains. Next you’ll run this calculation for several neurons at once.',
  },
  {
    idea: 'One neuron combines two switches into one total. Let’s use two neurons. Each row of X gives the settings of switches A and B, with 1 for on and 0 for off. Read down a column of W to find one neuron’s two weights, first for A and then for B.',
    example:
      'Third pair    X[2] = [1, 0]\n\nFirst neuron    column 0 of W\n1 × 1.5 + 0 × (−0.5) − 0.5 = 1\n\nSecond neuron   column 1 of W\n1 × (−0.5) + 0 × 1.5 − 0.5 = −1\n\nThird row of totals Z[2] = [1, −1]',
    explain:
      'X now includes [0, 0], so we have all four pairs. X @ W does the multiply-and-add calculation for every row of X and column of W. The row and column must have the same length, here two. Four pairs and two neurons give a table Z of shape (4, 2).\n\nThe last −0.5 in each calculation comes from b. Adding b applies one bias per neuron to every row. NumPy calls this repetition broadcasting.',
    task: 'Complete the return line using X, W and b. Predict the two totals for [0, 0] before you run it. Then check the first and third rows of the printed table.',
    ...task(
      inputs.split('\nY =')[0].replace(' Y holds the target for each row.', '') +
        '\n' +
        parameters.split('\nV =')[0] +
        `

def totals(X, W, b):
    return ...

print(totals(X, W, b))`,
      'X @ W + b',
    ),
    hint: 'Multiply X by W with @, then add b. When both switches are off, only the two biases remain.',
    tests: `xx = np.array([[1.,0.,3.],[0.,2.,1.]])
ww = np.array([[1.,-1.],[0.,2.],[1.,0.]])
bb = np.array([1.,-2.])
assert np.allclose(totals(xx,ww,bb),xx @ ww + bb), "Use matrix multiplication with X first and add one bias per column."`,
    takeaway:
      'The first row is [−0.5, −0.5] and the third is [1, −1]. We call the two neurons working side by side a layer.',
  },
  {
    idea: 'The lamp should light when exactly one switch is on. This rule is called exclusive OR, or XOR. If B is off, turning A on should turn the lamp on. If B is on, turning A on should turn the lamp off. One weighted sum cannot do both because turning A on always adds the same weight.',
    example:
      'Pair    Totals Z     Signals     Goal\n[0, 0]  [−0.5,−0.5]  [0, 0]      off\n[0, 1]  [−1, 1]      [0, 1]      on\n[1, 0]  [1, −1]      [1, 0]      on\n[1, 1]  [0.5, 0.5]   [0.5, 0.5]  off',
    explain:
      'Give each neuron a rule for when to send a signal. ReLU keeps a positive total and turns anything else into zero. A change from −1 to 0 leaves the signal off, while a change from 0 to 1 switches it on. The same increase can have different effects. This makes ReLU a nonlinear activation function.\n\nRead the graph from left to right as the total increases. The height of the dot shows the signal. Even with both switches on, both neurons still send 0.5. We’ll need to train them to get the lamp right.',
    task: 'Use np.maximum(a, b) to keep the larger of two values at each position. Compare every entry of Z with zero. What should happen to the 2 in the first row?',
    ...task(
      `import numpy as np

def relu(Z):
    return ...

print(relu(np.array([[-1., 2.], [0., -0.5]])))`,
      'np.maximum(0, Z)',
    ),
    hint: 'Put 0 and Z inside np.maximum, separated by a comma. The result needs one value for each original entry.',
    tests: `zz = np.array([[0.3,-1.,2.],[0.,-3.,1.]])
assert np.array_equal(relu(zz), np.maximum(0,zz)), "Keep the original shape and every positive value. Turn the negatives into zeros."`,
    takeaway:
      'The 2 survives unchanged. A signal can be any positive number. The next layer combines these signals into one guess for the lamp.',
  },

  {
    idea: 'A forward pass is the journey from inputs to a prediction. Start with the two totals Z from lesson 7. Apply ReLU from lesson 8 to get signals H. These neurons sit between the inputs and the final answer, so we call them the hidden layer.',
    example:
      'Switches X       [1, 0]\nTotals Z         [1, −1]\nSignals H        [1, 0]\n\nOutput weights V are 0.5 and 0.5.\nOutput bias c is 0.\nScore S = 1 × 0.5 + 0 × 0.5 + 0 = 0.5\nTarget Y = 1',
    explain:
      'The output neuron uses H as its input. V has one column of weights, so H @ V turns four rows of two signals into four rows of one score. Add c to each score. A score can be negative or above 1. We want it near 1 for on and near 0 for off. Y holds the correct answers and stays out of the prediction.\n\nIn Python, return Z, H, S sends back three arrays. The three names before = receive them in that order. We keep Z and H because we’ll need them to find which weights should change.',
    task: 'Fill in the three lines of forward. First compute the totals, then apply ReLU, then compute the scores. Find the last printed score for [1, 1]. How does it compare with the desired 0?',
    ...task(
      model +
        `

def forward(X, W, b, V, c):
    Z = ...
    H = ...
    S = ...
    return Z, H, S

Z, H, S = forward(X, W, b, V, c)
print(S)`,
      'X @ W + b',
      'np.maximum(0, Z)',
      'H @ V + c',
    ),
    hint: 'Use X, W and b for Z. Compare Z with zero using np.maximum to get H. Repeat the weighted sum with H, V and c for S.',
    tests: fixture + '\n' + testForward,
    takeaway:
      'With both switches on, both hidden signals are 0.5. The score is 0.5 too, halfway above the target of 0. The network still needs to learn.',
  },
  {
    idea: 'How far off are all four guesses together? Subtract each target from its score. A miss of −0.5 and a miss of +0.5 would cancel if we added them. Square each miss first and both count as 0.25. Their size matters in either direction.',
    example:
      'One row    (0.5 − 1)² / 2 = 0.125\n\nPair     Score  Target  Row loss\n[0, 0]   0      0       0\n[0, 1]   0.5    1       0.125\n[1, 0]   0.5    1       0.125\n[1, 1]   0.5    0       0.125\n\nSum = 0 + 0.125 + 0.125 + 0.125 = 0.375\nMean loss = 0.375 / 4 = 0.09375',
    explain:
      'A loss is a number we want to make small. Here each row costs half its squared error. The half simplifies the next lesson’s slope. Halving each square before averaging gives the same result as halving the average once at the end.\n\nKeep S and Y as matching columns of shape (4, 1). Then S - Y pairs each guess with its own answer. Write **2 to square each error and np.mean to average all four. Divide by 2 just once.',
    task: 'Finish loss so it returns one number. Run it with loss(S, Y) and check your result against the example. Then try loss(Y, Y). What happens when every guess is correct?',
    ...task(
      predictions +
        `

def loss(S, Y):
    return ...

print(loss(S, Y))`,
      'np.mean((S - Y)**2) / 2',
    ),
    hint: 'Put the subtraction in parentheses before **2. Take the mean, then divide by 2.',
    tests: `for s,y in [(S,Y),(Y,Y),(np.array([[1.],[3.]]),np.array([[0.],[1.]]))]:
    value=loss(s,y)
    assert np.shape(value)==() and np.isclose(value,np.mean((s-y)**2)/2), "Return half the average of the squared errors."`,
    takeaway:
      'Perfect predictions give zero loss. Our starting loss of 0.09375 gives us a number to beat when we train.',
  },
  {
    idea: 'Loss tells us how bad a guess is. Which way should we move it? Try a simpler model with just one weight w. Its guess is w and its target is 3. Imagine a graph where moving right increases w and moving up increases loss. The slope tells us how fast loss rises or falls as we move right.',
    example:
      'At w = 1, loss = (1 − 3)² / 2 = 2\nTry a step h = 0.1 on each side.\n\nLeft     w = 0.9    loss = 2.205\nRight    w = 1.1    loss = 1.805\n\nChange in loss = 1.805 − 2.205 = −0.4\nChange in w = 1.1 − 0.9 = 0.2\nSlope estimate = −0.4 / 0.2 = −2',
    explain:
      'Read h as the distance from the middle to one dot. To find the slope, subtract the left loss from the right loss, then divide by the full distance between the dots, 2 * h. A negative answer means loss falls as you move right.\n\nAs the gap shrinks, the estimate approaches the slope at one point, called the derivative. For this half-square loss, the derivative is the error w − 3. Try w = 1, 3 and 4. Can you predict the three slopes from the errors alone?',
    task: 'Write the two-sided estimate using two calls to loss. The code uses h = 0.001 for a closer look. Predict the sign at w = 4 before running. A result like 0.9999999999999 is close enough to 1 because computers round decimal calculations.',
    ...task(
      `def loss(w):
    return (w - 3)**2 / 2

def slope(w, h):
    return ...

print(slope(1, 0.001))
print(slope(4, 0.001))`,
      '(loss(w + h) - loss(w - h)) / (2 * h)',
    ),
    hint: 'Call loss(w + h) for the right side and loss(w - h) for the left. Put their difference in parentheses before dividing by (2 * h). The checker changes the loss function too, so use the two measurements.',
    tests: `for point in [1,4,3,-0.25]:
    assert abs(slope(point,0.001)-(point-3)) < 0.00001, "Use right minus left, then divide by the distance between the probes."
_original_loss = loss
try:
    def loss(w):
        return w**3
    assert abs(slope(2,0.1)-12.01)<0.00001, "Call loss at both nearby points so your slope works for a different curve too."
finally:
    loss = _original_loss`,
    takeaway:
      'At 1 the slope is −2, so moving a little to the right lowers loss. At 4 the slope is +1, so moving a little to the left helps. At 3 the slope is zero.',
  },
  {
    idea: 'At w = 1 the target is 3, so we want to move right. The slope is −2. To move in the opposite direction, subtract the slope multiplied by a number called the learning rate. A rate of 0.25 means we use one quarter of the slope.',
    example:
      'Start at w = 1\nSlope = 1 − 3 = −2\nRate × slope = 0.25 × (−2) = −0.5\nNew w = 1 − (−0.5) = 1.5\n\nOld loss = (1 − 3)² / 2 = 2\nNew loss = (1.5 − 3)² / 2 = 1.125',
    explain:
      'Subtracting −0.5 adds 0.5. A positive slope sends us left instead. The learning rate controls how far we move. A rate of 1 happens to land on 3 here. A larger step can jump right past it.\n\nIn a network each weight and bias has its own slope, measured while the others stay fixed. Together these slopes form the gradient. Recalculating the gradient after each move and repeating the update is called gradient descent.',
    task: 'Use w, gradient and rate to return the new weight. The call below passes w - 3 as the gradient for this loss. Check that you get 1.5. Then change 0.25 to 2.5 in the last line. Did the larger step bring you closer to 3?',
    ...task(
      `def update(w, gradient, rate):
    return ...

w = 1
print(update(w, w - 3, 0.25))`,
      'w - rate * gradient',
    ),
    hint: 'Subtract the product of rate and gradient from the current weight.',
    tests: `for w,g,r in [(1,-2,0.25),(4,1,0.5),(3,0,0.1),(0,4,0.02)]:
    assert abs(update(w,g,r)-(w-r*g))<0.000001, "Use the given gradient and rate. A positive gradient should decrease the weight."`,
    takeaway:
      'At rate 2.5 the weight jumps from 1 to 6. The loss rises from 2 to 4.5. Even with the right direction, a step can be too large. Next we’ll find slopes when a weight affects the loss through a prediction.',
  },
  {
    idea: 'How much does the loss change if we nudge one weight? Follow the change in two steps. The weight changes the score, then the score changes the loss. Start with one input x = 2, weight w = 2, bias b = 0 and target 1.',
    example:
      'score = 2 × 2 + 0 = 4\nerror = 4 − 1 = 3\n\nNudge w by 0.001 → score rises by 0.002\nNudge b by 0.001 → score rises by 0.001\n\nLoss slope for w    dw = 3 × 2 = 6\nLoss slope for b    db = 3 × 1 = 3',
    explain:
      'Read dw as “how fast loss changes when w changes.” Increase w by 0.001. The score rises by twice as much because x is 2. For this half-square loss, the slope at the score is the error, 3. So loss rises about three times as much as the score does.\n\nThat gives dw = 3 × 2 = 6. A nudge of 0.001 in w raises loss by about 0.006. The bias b goes straight into the score, so its multiplier is 1. Multiplying slopes along a path is the chain rule.',
    task: 'Fill in dw and db using the names error and x. Return the pair in that order. Predict what happens to dw in the second call, where x is zero.',
    ...task(
      `def gradients(x, w, b, target):
    score = x * w + b
    error = score - target
    dw = ...
    db = ...
    return dw, db

print(gradients(2, 2, 0, 1))
print(gradients(0, 2, 0, 1))`,
      'error * x',
      'error',
    ),
    hint: 'Use * to multiply error by x for dw. Multiplying error by 1 for db leaves error unchanged.',
    tests: `for x,w,b,t in [(2,2,0,1),(0,2,1,2),(-3,1,2,0)]:
    dw,db=gradients(x,w,b,t)
    e=x*w+b-t
    assert dw==e*x and db==e, "Which change reaches the score through x, and which reaches it directly?"`,
    takeaway:
      'The second call gives (0, −1). With x = 0, any weight gives the same score. The bias can still change it. A negative db tells us to increase the bias.',
  },
  {
    idea: 'For the lamp, the last layer uses each hidden signal as an input. Its weights V and bias c are shared by all four rows. To get one slope for a weight, add up what each row contributes. The four rows together are a batch.',
    example:
      'Row [1, 0]    score 0.5    target 1\nD for this row = (0.5 − 1) / 4 = −0.125\n\nH.T @ D   (2 × 4) @ (4 × 1) → (2 × 1)\nFirst weight, all four rows\n0 × 0 + 0 × (−0.125)\n+ 1 × (−0.125) + 0.5 × 0.125 = −0.0625',
    explain:
      'Lesson 13 gave us error × input for one weight. Here the inputs are H. Since the loss is an average, divide each error by the row count, len(H). Call the resulting column D. Each row now contributes D times its hidden signal.\n\nThe transpose H.T turns the first column of H into the row [0, 0, 1, 0.5]. The second column becomes another row. H.T @ D multiplies each row by the column D and adds the products, giving a slope per weight.\n\nThe bias affects every score directly. D.sum(axis=0) adds down the rows. In the print lines, text in quotes labels the numbers that follow.',
    task: 'Complete output_gradients. For dV, return a column with one slope per weight. For dc, return a NumPy array containing one bias slope. Its shape (1,) means one entry in a single dimension.',
    ...task(
      predictions +
        `

def output_gradients(H, S, Y):
    D = ...
    dV = ...
    dc = ...
    return dV, dc

dV, dc = output_gradients(H, S, Y)
print("Weight slopes", dV, dV.shape)
print("Bias slope", dc, dc.shape)`,
      '(S - Y) / len(H)',
      'H.T @ D',
      'D.sum(axis=0)',
    ),
    hint: 'First divide (S - Y) by len(H). Use H.T @ D for both weights. D.sum(axis=0) keeps the bias shape. You already divided once, so a second average would make the gradients too small.',
    tests:
      fixture +
      `
dd=(ts-ty)/len(tx)
dv,dc=output_gradients(th,ts,ty)
assert np.shape(dv)==tv.shape and np.allclose(dv,th.T @ dd), "Pair each hidden column with the average-scaled errors."
assert np.shape(dc)==tc.shape and np.allclose(dc,dd.sum(axis=0)), "Sum down the rows with axis=0 to keep the bias shape."`,
    takeaway:
      'Each weight slope is −0.0625. The bias slope is 0 − 0.125 − 0.125 + 0.125 = −0.125. Gradient descent will increase both weights and the bias on the first step.',
  },
  {
    idea: 'How can a hidden neuron learn when only the output has a target? Follow the slope backward through each connection. This is backpropagation. Start from one row of D and multiply by each output weight to find the slope for each hidden signal.',
    example:
      'Input [1, 0]     Z = [1, −1]\nD = −0.125       V has two weights of 0.5\n\n−0.125 × 0.5 = −0.0625 for each signal\nSlopes for H       [−0.0625, −0.0625]\nKeep where Z > 0   [True,    False]\nSlopes for Z       [−0.0625, 0]',
    explain:
      'D has one slope per row. V.T turns the two output weights into a row. D @ V.T gives two slopes per row, one for each hidden signal.\n\nAt Z = −1, a tiny change still gives zero after ReLU. At Z = 1, every tiny change passes through. In NumPy, Z > 0 asks “is this entry positive?” Multiplication treats True as 1 and False as 0. This keeps or blocks each slope. At exactly zero we choose to block it.\n\nCall the resulting slopes G. For each hidden weight, multiply the incoming switch value by its neuron’s slope in G, then sum across examples. That’s the same rule we used for the output layer.',
    task: 'For G, use D @ V.T to send each slope to both hidden neurons, then apply the comparison with *. Repeat the last lesson with X and G in place of H and D to find dW and db. Use the original weights throughout.',
    ...task(
      predictions +
        '\n\n' +
        reverse
          .replace('(D @ V.T) * (Z > 0)', '...')
          .replace('X.T @ G', '...')
          .replace('G.sum(axis=0)', '...') +
        '\n\ndW, db, dV, dc = backward(X, Y, Z, H, S, V)\nprint("Hidden weights", dW)\nprint("Hidden biases", db)\nprint("Output weights", dV)\nprint("Output bias", dc)',
      '(D @ V.T) * (Z > 0)',
      'X.T @ G',
      'G.sum(axis=0)',
    ),
    hint: 'D @ V.T produces a 4 by 2 table, the same shape as Z. Multiply it by (Z > 0) entry by entry. Combine X.T @ G for the weights and G.sum(axis=0) for the biases.',
    tests: fixture + '\n' + testBack,
    takeaway:
      'A zero slope can also come from cancellation. For the first hidden bias, rows [1, 0] and [1, 1] contribute −0.0625 and +0.0625. Together they give zero on this step.',
  },

  {
    idea: 'How can we check the backward pass without repeating its math? Measure what happens to loss when we move one weight a little. Compare the measured slope with the one backward returned. Start with V[0, 0], the first output weight.',
    example:
      'Try a distance h = 0.01 on each side\nWeight 0.51    loss 0.093140625\nWeight 0.49    loss 0.094390625\n\nLoss change   = −0.00125\nWeight change = 0.02\nSlope = −0.00125 / 0.02 = −0.0625',
    explain:
      'The function cost(v) runs a forward pass using the trial weights v and returns the mean loss. Keep every other number fixed. Writing plus = V gives the same array a second name, so a change to plus would also change V. V.copy() gives independent numbers to edit.\n\nThe brackets in plus[0, 0] select the first row and first column. On the left of = they tell Python which entry to replace. Repeat the two-dot measurement from lesson 11 using these two copies.',
    task: 'In check, set the top entry of each copy to the original weight plus or minus h. Return the change in loss divided by the distance between the two weights. The exercise uses a smaller h of 0.00001. Compare the two printed slopes.',
    ...task(
      model +
        '\n\n' +
        functions +
        `

def cost(v):
    Z, H, S = forward(X, W, b, v, c)
    return np.mean((S - Y)**2) / 2

def check(V, h):
    plus = V.copy()
    minus = V.copy()
    plus[0, 0] = ...
    minus[0, 0] = ...
    return ...

Z, H, S = forward(X, W, b, V, c)
dW, db, dV, dc = backward(X, Y, Z, H, S, V)
print("Measured slope", check(V, 0.00001))
print("Backward slope", dV[0, 0])`,
      'V[0, 0] + h',
      'V[0, 0] - h',
      '(cost(plus) - cost(minus)) / (2 * h)',
    ),
    hint: 'Start both edits from V[0, 0]. Put parentheses around cost(plus) - cost(minus) and divide by (2 * h). Subtract in that order to keep the sign correct.',
    tests: `for v in [np.array([[0.5],[0.5]]),np.array([[-0.25],[0.3]])]:
    saved=v.copy()
    zz,hh,ss=forward(X,W,b,v,c)
    analytic=backward(X,Y,zz,hh,ss,v)[2][0,0]
    assert np.isclose(check(v,0.00001),analytic), "Nudge just the top entry in V. Divide the change in loss by twice h."
    assert np.array_equal(v,saved), "Keep V unchanged by working on two copies."`,
    takeaway:
      'Both answers should be close to −0.0625. A computer rounds long decimals, so the last digits can differ. This checks one weight. To test the second one in a separate copy, change every [0, 0] in check and in the last print line to [1, 0].',
  },
  {
    idea: 'You can now train the lamp. Each round predicts all four scores, computes all the slopes, then adjusts the weights and biases. These adjustable numbers are called parameters. One round here uses every example once, so it is also one epoch.',
    example:
      'First step for V[0, 0]\nOld weight = 0.5    slope = −0.0625\nRate = 0.5\nNew weight = 0.5 − 0.5 × (−0.0625)\n           = 0.53125\n\nNext round uses the new weight.',
    explain:
      'A for loop repeats the lines indented under it. With 50 steps, range(steps) gives i the values 0 through 49. Each time, forward and backward recompute the scores and slopes. W = W - rate * dW uses the current W on the right, then saves the updated array under the same name. NumPy changes every entry at once.\n\nA class is the decision, 0 for off or 1 for on. The comparison S >= 0.5 asks if each score is at least 0.5. The call .astype(int) converts True to 1 and False to 0. The call .ravel() puts the answers on one line and .round(4) rounds scores to four decimal places.',
    task: 'In train, fill in the four updates. Leave return aligned with for so all 50 rounds run. The last lines predict again. A score of 0.5 or higher means on. Check for classes 0, 1, 1, 0 and a mean loss below 0.001.',
    ...task(
      model +
        '\n\n' +
        functions +
        '\n\n' +
        loop.replace(/ = [WbVc] - rate \* d[WbVc]/g, ' = ...') +
        '\n\n' +
        report,
      'W - rate * dW',
      'b - rate * db',
      'V - rate * dV',
      'c - rate * dc',
    ),
    hint: 'Pair W with dW, b with db, V with dV and c with dc. Subtract rate times each slope. The final comparison S >= 0.5 gives True or False. .astype(int) turns those into 1 or 0. .ravel() puts the answers in one line and .round(4) shows four decimal places at most.',
    tests:
      fixture +
      '\n' +
      testForward +
      '\n' +
      testBack +
      '\n' +
      testTrain +
      `
assert np.array_equal(S >= 0.5, [[0],[1],[1],[0]]) and np.mean((S-Y)**2)/2<0.001, "Run the full 50 steps at rate 0.5 and recompute S after training."`,
    takeaway:
      'A loss near 3.37e-05 means about 0.0000337. The e-05 moves the decimal point five places left. You trained a network on all four possible XOR inputs. To measure how well a network handles new examples, you would need data it never saw during training.',
  },
  {
    idea: 'Build your own network for a new lamp. It lights when the switches match, even when both are off. This rule is called XNOR. Before writing code, predict the target for each pair. Two digits such as 01 mean the first switch is off and the second is on.',
    example:
      'Switches    00    01    10    11\nTarget       1     0     0     1\n\nBefore training, for [1, 0]\nH = [1, 0]\nS = 1 × (−0.5) + 0 × (−0.5) + 1 = 0.5\nTarget = 0, so the score must fall.',
    explain:
      'The targets have flipped. We start with negative output weights and bias 1, so a stronger hidden signal lowers the score. Keep the same ReLU and half-squared error. Subtracting the new targets automatically changes which direction to learn. Use each function’s inputs because the checker also tries other inputs, weights and step counts.\n\nTry [1, 1] next. Its starting score is also 0.5. Should it move in the same direction as the score for [1, 0]? Check your prediction after training.',
    task: 'Replace each line of dots with your own code. Write forward, then backward, then train. Start each function’s lines with four spaces. Use eight spaces inside the loop, then return to four for the final return.\n\nAt the left edge, call train for 50 steps at rate 0.5. Use its returned weights and biases to recompute S. Print the classes and mean loss. Aim for four correct classes and a loss below 0.001.',
    starter:
      project +
      `

def forward(X, W, b, V, c):
    # 1. Compute hidden totals, apply ReLU, then score.
    # Return Z, H, S in this order.
    ...

def backward(X, Y, Z, H, S, V):
    # 2. Find D, then output slopes, then hidden slopes.
    # Return dW, db, dV, dc in this order.
    ...

def train(X, Y, W, b, V, c, steps, rate):
    # 3. Repeat forward, backward and all four updates.
    # Return W, b, V, c after the loop.
    ...

# 4. Start these lines at the left edge.
# Train, predict again, then print classes and loss.
...`,
    solution: completedProject,
    hint: 'Use four spaces inside each function and eight inside its loop. Revisit lesson 9 for forward, lessons 14 and 15 for backward and lesson 17 for train. Save the result with W, b, V, c = train(X, Y, W, b, V, c, 50, 0.5). Then call forward again and compare S with 0.5.',
    tests:
      fixture +
      '\n' +
      testForward +
      '\n' +
      testBack +
      '\n' +
      testTrain +
      `
assert np.array_equal(Y,[[1],[0],[0],[1]]), "The lamp is on when both switches match."
assert np.shape(S)==Y.shape and np.allclose(S,forward(X,W,b,V,c)[2]), "Recompute the scores with your trained parameters."
assert np.array_equal(S>=0.5,Y) and np.mean((S-Y)**2)/2<0.001, "Check the final predictions and mean loss. Try 50 steps at rate 0.5."
assert _out.strip(), "Print your predictions and loss so you can inspect them."`,
    takeaway:
      'You built the three parts you’ll use again for digits. A forward pass makes guesses. A backward pass measures how each weight affects the loss. A loop uses those slopes to update the network. Save your program. Next, each input will be a tiny square of a picture and you’ll choose among ten answers.',
  },
  ...digitDataLessons,
  ...digitMathLessons,
  ...digitProjectLessons.map((lesson, i) =>
    i === 5 ? { ...lesson, tests: [classifierChecks, lesson.tests, reportCheck].join('\n') } : lesson,
  ),
]

export const numpyPass = '__NUMPY_CHECK_PASSED__'
export function checkedProgram(lesson: NumpyLesson, source: string) {
  return [
    source,
    '',
    'import sys as _sys',
    '_out = _sys.stdout.getvalue()',
    lesson.tests,
    'print("\\n' + numpyPass + '")',
  ].join('\n')
}

// Check only the completed part of the capstone. The last check still requires
// the entire program, including the learner's own predictions and report.
export function projectCheckpoint(source: string) {
  const blank = source.indexOf('...')
  if (blank === -1) return
  const before = source.slice(0, blank)
  const stages = [...before.matchAll(/^def (forward|backward|train)\s*\(/gm)]
  const atLeftEdge = before.endsWith('\n')
  const count = atLeftEdge ? stages.length : stages.length - 1
  if (count < 1 || count > 3) return
  const names = ['forward', 'backward', 'train']
  const next = ['backward', 'train', 'your final predictions'][count - 1]
  if (stages.some((stage, i) => stage[1] !== names[i])) return
  const name = names[count - 1]
  const program = [
    before.slice(0, stages[count]?.index),
    fixture,
    ...[testForward, testBack, testTrain].slice(0, count),
    'print("Checks passed through ' + name + '. Next, write ' + next + '.")',
  ].join('\n')
  return { name, program }
}

const digitCredit =
  'MNIST subset by Yann LeCun and Corinna Cortes, derived from NIST. The first 5,000 train and 1,000 test images were repacked for this course. https://keras.io/api/datasets/mnist/ · https://creativecommons.org/licenses/by-sa/3.0/'
export function withDigitData(source: string, base64: string) {
  if (!source.includes('mnist-small.bin')) return source
  return (
    '# ' +
    digitCredit +
    '\nimport io, base64\n' +
    source.replace('"mnist-small.bin"', 'io.BytesIO(base64.b64decode("' + base64 + '"))')
  )
}
export function numpyNotebook(base64?: string) {
  const cells: object[] = []
  function md(source: string) {
    cells.push({ cell_type: 'markdown', metadata: {}, source })
  }
  md(
    '# Neural networks from scratch with NumPy\n\nUse Python 3.10+ with NumPy installed. Each box of code is a cell. Click inside it, replace each set of three dots with your code and press Shift + Enter. The result appears underneath. Compare the first two results with the worked answers at the end. From lesson 3 onward, run the check cell after each exercise. If it reports an error, edit and run the exercise again before retrying the check.\n\nThe pictures and drawing pad are on the website. The code runs here on its own. To test your final program in isolation, restart the kernel (this clears old variables), run the digit data cell if provided and run your program again.',
  )
  numpyLessons.forEach((l, i) => {
    const stage = numpyStages[numpyStage(i)]
    if (stage.first === i) md('## ' + stage.title)
    if (i === 18) {
      md(
        digitCredit +
          '\n\n' +
          (base64
            ? 'Run the data cell once to load your local copy. If you restart the kernel, run this cell again before opening digit data.'
            : 'Place mnist-small.bin in the working directory before running the data exercises.'),
      )
      if (base64)
        cells.push({
          cell_type: 'code',
          execution_count: null,
          metadata: { tags: ['dataset'], jupyter: { source_hidden: true }, collapsed: true },
          outputs: [],
          source:
            'import base64, io\n_mnist = base64.b64decode("' + base64 + '")\nprint("Digit data ready")',
        })
    }
    md(
      [
        '### ' + (i + 1) + '. ' + numpyTopics[i][1],
        l.idea,
        '    ' + l.example.replaceAll('\n', '\n    '),
        l.explain,
        ...(l.deeper
          ? [
              '<details><summary>Why does the slope equal P − Y?</summary>\n\n' +
                l.deeper +
                '\n\n</details>',
            ]
          : []),
        '**Your turn**  \n' + l.task,
      ].join('\n\n'),
    )
    cells.push({
      cell_type: 'code',
      execution_count: null,
      metadata: {},
      outputs: [],
      source: base64 ? l.starter.replace('"mnist-small.bin"', 'io.BytesIO(_mnist)') : l.starter,
    })
    if (i >= 2)
      cells.push({
        cell_type: 'code',
        execution_count: null,
        metadata: { tags: ['check'], jupyter: { source_hidden: true } },
        outputs: [],
        source:
          '# Run this check after the exercise.\n' +
          l.tests.replace(/^assert _out.*$/gm, '') +
          '\nprint("Correct")',
      })
    md('<details><summary>Hint</summary>\n\n' + l.hint + '\n\n</details>')
  })
  md(
    [
      '## Rebuild from memory',
      rebuildTask,
      'Start a fresh notebook session. Run the digit data cell if provided, then paste the loader below into a new code cell. Write your own program underneath. Use seed 42 for shuffling. Aim for 70% or better. Try explaining one mistake before comparing your work with the reference.',
      '    ' +
        (base64
          ? rebuildStarter.replace('"mnist-small.bin"', 'io.BytesIO(_mnist)')
          : rebuildStarter
        ).replaceAll('\n', '\n    '),
      ...projectGuide.map((step) => '- `' + step.signature + '` (lesson ' + step.lesson + ')'),
    ].join('\n\n'),
  )
  md('## Reference programs')
  numpyLessons.forEach((l, i) =>
    md(
      '### ' +
        (i + 1) +
        '. ' +
        numpyTopics[i][1] +
        '\n\n    ' +
        (base64 ? l.solution.replace('"mnist-small.bin"', 'io.BytesIO(_mnist)') : l.solution).replaceAll(
          '\n',
          '\n    ',
        ) +
        '\n\n' +
        l.takeaway,
    ),
  )
  return JSON.stringify(
    {
      nbformat: 4,
      nbformat_minor: 4,
      metadata: { kernelspec: { display_name: 'Python 3', name: 'python3', language: 'python' } },
      cells,
    },
    null,
    2,
  )
}
