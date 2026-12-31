import type { NumpyLesson } from './numpyLessons.ts'

// Two rows with tiny, made-up inputs let a learner check the same numbers
// by hand all the way from the hidden layer to the gradient.
const tiny = `X = np.array([[2., 1.], [1., 0.]])
W = np.array([[1., 0.], [0., 1.]])
b = np.zeros(2)
V = np.array([[0., 1., 0.], [1., 0., 0.]])
c = np.zeros(3)`

const scale = `def softmax(S):
    shifted = S - S.max(axis=1, keepdims=True)
    weights = np.exp(shifted)
    return weights / weights.sum(axis=1, keepdims=True)`

const forward = `def forward(X, W, b, V, c):
    Z = X @ W + b
    H = np.maximum(0, Z)
    S = H @ V + c
    return Z, H, softmax(S)`

function exercise(template: string, ...answers: string[]) {
  const starter = 'import numpy as np\n\n' + template
  let index = 0
  return { starter, solution: starter.replace(/\.\.\./g, () => answers[index++]) }
}

export const digitMathLessons: NumpyLesson[] = [
  {
    idea: 'For the lamp we supplied the starting weights. For an image, which pixel should matter to which neuron? We don’t know yet. Initialization means choosing the numbers we’ll start training with. Give each hidden neuron different random weights so they can learn different patterns.',
    example:
      'One image → 784 pixel values\nHidden layer → 32 signals\nOutput layer → 10 possible digits\n\nW has shape (784, 32)   b has 32\nV has shape (32, 10)    c has 10',
    explain:
      'Read a weight table as “how many signals come in, how many go out.” W takes 784 pixels to 32 hidden neurons. We chose 32. V takes those 32 signals to 10 classes, one for each possible digit. Each column feeds one neuron. Its bias starts at zero.\n\nIn rng.normal(center, spread, shape), a center of 0 gives us both positive and negative weights. The spread controls their typical size. We use a starting rule for ReLU, np.sqrt(2 / number_of_inputs). The square root of 4 is 2 because 2 × 2 = 4. More inputs mean a smaller spread so the total stays manageable.',
    task: 'First build a tiny model with 4 inputs, 3 hidden neurons and 2 classes. Follow the W line to fill in V and use np.zeros for c. Count how many signals enter each output. That number goes under the 2 in the spread rule. The code then builds the full model. Predict all four shapes before running. The default seed=42 repeats the same sequence unless you supply another seed.',
    ...exercise(
      `def initialize(inputs, hidden, classes, seed=42):
    rng = np.random.default_rng(seed)
    W = rng.normal(0, np.sqrt(2 / inputs), (inputs, hidden))
    b = np.zeros(hidden)
    V = ...
    c = ...
    return W, b, V, c

W, b, V, c = initialize(4, 3, 2)
print(W.round(3))
W, b, V, c = initialize(784, 32, 10)
print(W.shape, b.shape, V.shape, c.shape)`,
      'rng.normal(0, np.sqrt(2 / hidden), (hidden, classes))',
      'np.zeros(classes)',
    ),
    hint: 'Use the same generator rng for both layers. For V the spread is np.sqrt(2 / hidden) and the shape is (hidden, classes). The last bias vector needs classes entries.',
    tests: `for _i, _h, _k, _seed in [(4, 3, 2, 42), (6, 5, 4, 43)]:
    _w, _b, _v, _c = initialize(_i, _h, _k, _seed)
    _rng = np.random.default_rng(_seed)
    assert np.shape(_w) == (_i, _h) and np.allclose(_w, _rng.normal(0, np.sqrt(2 / _i), (_i, _h))), "Keep the W line and the seed. Generate W first."
    assert np.shape(_v) == (_h, _k), "V needs one row per hidden signal and one column per class."
    assert np.allclose(_v, _rng.normal(0, np.sqrt(2 / _h), (_h, _k))), "Use rng again, with spread np.sqrt(2 / hidden). Keep the same generator for both layers."
    assert np.shape(_b) == (_h,) and np.shape(_c) == (_k,) and not np.any(_b) and not np.any(_c), "Make one flat array of zeros per layer. The output bias has one entry per class."`,
    takeaway:
      'You can now change the number of hidden neurons without rewriting the network. Initialize once before training. Repeating it each round would discard everything learned.',
  },
  {
    idea: 'The lamp needed one score. Now each possible digit gets its own score. Think of each output column as asking “how much does this image look like my digit?” To see every calculation, shrink the problem to two hidden signals and three possible digits, 0, 1 and 2.',
    example:
      'Signals H = [2, 1]    Biases are 0\n\nDigit     0    1    2\nV row 0   0    1    0\nV row 1   1    0    0\n\nScore for 0 = 2 × 0 + 1 × 1 = 1\nScore for 1 = 2 × 1 + 1 × 0 = 2\nScore for 2 = 2 × 0 + 1 × 0 = 0',
    explain:
      'In the practice code, W passes both inputs straight through. The first row [2, 1] is already positive, so ReLU leaves it alone. H @ V + c multiplies those signals by each column of V and adds the matching bias. We call the table of scores S. Even a negative score can win if all the others are smaller.\n\nFor [1, 2, 0] the largest score is 2. Its position is 1, so we predict digit 1. In np.argmax(S, axis=1), axis=1 means look across each row and return the winning position. Using axis=0 would look down each column and compare different pictures.',
    task: 'Use the familiar hidden layer to return a table of raw scores. Then get one predicted digit per row. Check that the first pair of inputs produces the scores above.',
    ...exercise(
      `def scores(X, W, b, V, c):
    Z = X @ W + b
    H = np.maximum(0, Z)
    return ...

def predict(S):
    return ...

` +
        tiny +
        `

S = scores(X, W, b, V, c)
print("Scores", S)
print("Digits", predict(S))`,
      'H @ V + c',
      'np.argmax(S, axis=1)',
    ),
    hint: 'V holds the output weights. Multiply H by V using @ and add c. For predict, ask np.argmax to look across columns in each row with axis=1.',
    tests: `_x = np.array([[1., -2.], [0., 3.], [2., 1.]])
_w = np.array([[0.3, -0.8], [0.6, 0.1]])
_b = np.array([0.25, -0.2])
_v = np.array([[1., -2., 0., 1.], [0., 1., -1., 0.]])
_c = np.array([0.1, 0.3, -0.2, 0.4])
_s = scores(_x, _w, _b, _v, _c)
assert np.shape(_s) == (3, 4) and np.allclose(_s, np.maximum(0, _x @ _w + _b) @ _v + _c), "Use H for the output layer. Add the bias c. Keep all the scores, including negative ones."
_picks = predict(np.array([[-1., -5., -6., -3.], [8., 9., 10., 7.]]))
assert np.array_equal(_picks, [0, 2]), "Return the position of each row’s largest score. Look across each row with axis=1."`,
    takeaway:
      'Both toy rows chose 1. For the digit network, each row will contain ten scores. The code to pick a winner stays the same.',
  },
  {
    idea: 'Did the winning digit barely beat the others? Softmax turns a row of scores into positive shares that add to 1. Multiply a share by 100 to read it as a percentage. A share of 0.665 gives that digit a predicted probability of 66.5%. The symbol ≈ means “approximately equal to.”',
    example:
      'Scores        1       2       0\nSubtract 2   −1       0      −2\nnp.exp    0.368   1.000   0.135\n\nTotal ≈ 1.503\nDivide each entry by that total.\nP ≈ [0.245, 0.665, 0.090]',
    explain:
      'Why not divide the original scores by their sum? A negative score could give a negative probability. The exponential function np.exp makes every weight positive and keeps them in order. It sends 0 to 1. Every step up by 1 multiplies the weight by about 2.718. Shifting every score down by the same amount scales all weights together, so their shares stay the same. Subtract the largest score to avoid huge numbers.\n\nFor two images and three digits, S has shape (2, 3). Using axis=1 finds a maximum across each row. keepdims=True keeps those two maxima in a column of shape (2, 1). NumPy subtracts each image’s own maximum from all three scores. Use the same trick for the totals.',
    task: 'Complete softmax, then use it in forward to return Z, H and the probability table P. We keep Z and H to learn from mistakes later. The second score row adds 1000 to every entry. Predict its probabilities and compare both printed rows.',
    ...exercise(
      `def softmax(S):
    largest = S.max(axis=1, keepdims=True)
    weights = np.exp(...)
    total = ...
    return ...

def forward(X, W, b, V, c):
    Z = X @ W + b
    H = np.maximum(0, Z)
    S = H @ V + c
    return Z, H, ...

S = np.array([[1., 2., 0.], [1001., 1002., 1000.]])
print(softmax(S).round(3))`,
      'S - largest',
      'weights.sum(axis=1, keepdims=True)',
      'weights / total',
      'softmax(S)',
    ),
    hint: 'Subtract largest from S inside np.exp. Add the resulting weights across each row with .sum(axis=1, keepdims=True). Divide weights by total. Call softmax on S at the end of forward.',
    tests: `_s = np.array([[1000., 1000., 1000.], [-1001., -1000., -999.]])
_p = softmax(_s.copy())
assert np.shape(_p) == _s.shape and np.isfinite(_p).all(), "Subtract the largest value of each row before calling np.exp. Keep one probability per score."
assert np.allclose(_p.sum(axis=1), 1), "Divide by each row’s own total, using axis=1 and keepdims=True."
assert np.allclose(_p, [[1/3, 1/3, 1/3], [0.09003057, 0.24472847, 0.66524096]]), "Take np.exp of the shifted scores, then divide the positive weights by the row total."
_x = np.array([[1., -2.], [0., 1.]])
_v = np.array([[2., 1., -1.], [1., -2., 1.]])
_z, _h, _prob = forward(_x, np.eye(2), np.zeros(2), _v, np.ones(3))
assert np.array_equal(_z, _x) and np.array_equal(_h, np.maximum(0, _x)) and np.allclose(_prob, softmax(_h @ _v + 1)), "Return Z, H and softmax(S), in that order."`,
    takeaway:
      'Both rows match. Softmax keeps the winner, but even a high probability can go to the wrong digit. To find out, we need the true label.',
  },
  {
    idea: 'Imagine the correct digit is 1. The model returns three probabilities. Which one should we reward? Put a 1 in the column for the correct digit and a 0 everywhere else. This is called one-hot encoding. The single 1 marks the answer.',
    example:
      'Column         0      1      2\nProbabilities  0.245  0.665  0.090\nTarget         0      1      0\nMultiply       0      0.665  0\n\nThe correct digit got about 66.5%.',
    explain:
      'Lowercase y holds the labels. Uppercase Y holds one target row per picture. np.eye(3) gives three ready-made rows, [1, 0, 0], [0, 1, 0] and [0, 0, 1]. The 1 moves one place right on each row.\n\nRemember how we shuffled pictures by selecting rows? Use table[y] the same way. If y holds [2, 0], take row 2 and then row 0. The result has shape (2, 3). All three columns stay, even though neither picture shows digit 1.',
    task: 'Create the table with one column per class, then select rows using y. Confirm that the last row repeats the first. Try changing classes from 3 to 10 in the print call.',
    ...exercise(
      `def one_hot(y, classes):
    table = ...
    return ...

y = np.array([1, 0, 2, 1])
print(one_hot(y, 3))`,
      'np.eye(classes)',
      'table[y]',
    ),
    hint: 'np.eye(classes) creates all possible rows. table[y] takes one row for each label. A label of 0 selects the first row.',
    tests: `for _labels, _n in [(np.array([1, 0, 1]), 4), (np.array([9]), 10), (np.array([2, 2, 0, 1]), 3)]:
    _targets = one_hot(_labels.copy(), _n)
    assert np.shape(_targets) == (len(_labels), _n), "Use classes for the width even when some digits are missing from y. Keep one row per label."
    assert np.array_equal(_targets, np.eye(_n)[_labels]), "Put the single 1 in the column matching that row’s label. Keep repeated labels."`,
    takeaway:
      'For digit 0, the first entry is 1. For digit 9, the tenth entry is 1. Now each target row lines up exactly with its probability row.',
  },
  {
    idea: 'A correct digit might receive 90% probability or just 1%. We want a small penalty for the first and a large one for the second. Cross-entropy uses the negative natural logarithm of the probability assigned to the correct digit.',
    example:
      'True digit    Probability    Loss\n1                 0.8        0.223\n0                 0.2        1.609\n\nMean ≈ (0.223 + 1.609) / 2\n     ≈ 0.916',
    explain:
      'np.log asks “what number went into np.exp to get this value?” Since np.exp(0) is 1, np.log(1) is 0. A positive probability below 1 gives a negative logarithm. The minus sign turns it into a penalty. We guard against a rounded zero with np.maximum(P, 1e-12). This raises anything smaller than one trillionth to that tiny value.\n\nFor the second image the model prefers digit 1 with 0.5, but the answer is 0. Multiply the penalties by its target [1, 0, 0] using * to keep only the cost of the 0.2 in column 0. Sum across each row to get one cost per image. Then average those costs.',
    task: 'Finish loss. Use the safe probabilities when taking the logarithm. Print a single mean for the two images. Then try loss(Y, Y) to see what happens when both answers are certain and correct.',
    ...exercise(
      `def loss(P, Y):
    safe = np.maximum(P, 1e-12)
    penalties = ...
    per_image = ...
    return ...

P = np.array([[0.1, 0.8, 0.1],
              [0.2, 0.5, 0.3]])
Y = np.array([[0., 1., 0.],
              [1., 0., 0.]])
print(loss(P, Y))`,
      '-Y * np.log(safe)',
      'penalties.sum(axis=1)',
      'np.mean(per_image)',
    ),
    hint: 'Multiply -np.log(safe) by Y entry by entry with *. Use penalties.sum(axis=1) to get the row totals. Use np.mean on those totals.',
    tests: `for _p, _labels in [(np.array([[0.1, 0.3, 0.6], [0., 0.9, 0.1]]), [2, 1]), (np.eye(2), [0, 1]), (np.array([[0., 1.]]), [0])]:
    _right = _p[np.arange(len(_labels)), _labels]
    _mean = loss(_p.copy(), np.eye(_p.shape[1])[_labels])
    assert np.shape(_mean) == () and np.isfinite(_mean), "Use safe before np.log and return one finite number for the whole batch."
    assert np.isclose(_mean, -np.log(np.maximum(_right, 1e-12)).mean()), "Keep only the correct digit’s penalty. Sum across columns, then average across images. Use 1e-12 as the floor."`,
    takeaway:
      'Two certain, correct answers cost zero. A confident mistake costs much more than a close call. We can now measure progress even before the winning digit changes.',
  },
  {
    idea: 'Which scores should rise and which should fall? Return to the row [1, 2, 0] with correct digit 1. For softmax followed by cross-entropy, the slope of the loss for each raw score is its probability minus its target.',
    example:
      'One image with true digit 1\nP      [0.245,  0.665, 0.090]\nY      [0,      1,     0    ]\nP − Y  [0.245, −0.335, 0.090]\n\nTwo images in the batch?\nDivide each row’s slopes by 2.',
    explain:
      'Try nudging the score for digit 1 up. Its share grows and the loss falls, so its slope is negative. Nudge a rival up and it takes some of that share away. Its slope is positive. We keep all three slopes because the scores compete.\n\nDivide by the image count once to get D. Each column of D now works like the lamp’s single output. H.T @ D adds each weight’s contributions across pictures. D @ V.T sends all the digit slopes back along their weights and adds them at each hidden neuron. Multiply by (Z > 0) to block paths where ReLU was off. This gives G.',
    deeper:
      'Call the sum of the exponential weights T. For one picture, softmax gives the correct digit a share of exp(correct score) / T. We can ignore the safety shift because it leaves the shares unchanged.\n\nA log turns division into subtraction, just as it undoes exp. So the negative log of that share is log(T) minus the correct score.\n\nTwo slope rules help here. The slope of log at T is 1/T, and the slope of exp is exp itself. Follow one score through exp, then the sum, then log. Multiply the slopes along this path as in lesson 13. The result is exp(score) × 1 × (1/T), which is P for that digit.\n\nSubtracting the correct score removes 1 from its own slope and leaves the others alone. That’s exactly what subtracting the target row Y does. The full row of slopes is P − Y.',
    task: 'Fill in D, dV and G. The line np.eye(3)[[1, 0]] creates targets for two pictures with labels 1 and 0. In the output, find column 0 of H and column 1 of P. Use them to check each picture’s contribution to dV[0, 1]. How much do they cancel out?',
    ...exercise(
      `def backward(X, Y, Z, H, P, V):
    D = ...
    dV = ...
    dc = D.sum(axis=0)
    G = ...
    dW = X.T @ G
    db = G.sum(axis=0)
    return dW, db, dV, dc

` +
        scale +
        '\n\n' +
        forward +
        '\n\n' +
        tiny +
        `
Y = np.eye(3)[[1, 0]]
Z, H, P = forward(X, W, b, V, c)
dW, db, dV, dc = backward(X, Y, Z, H, P, V)
print("Hidden signals H", H)
print("Probabilities P", P.round(3))
print("First contribution", H[0, 0] * (P[0, 1] - Y[0, 1]) / len(X))
print("Both together", dV[0, 1])
print("Gradient shapes", dW.shape, db.shape, dV.shape, dc.shape)`,
      '(P - Y) / len(X)',
      'H.T @ D',
      '(D @ V.T) * (Z > 0)',
    ),
    hint: 'Compute (P - Y) / len(X). Use H.T @ D for the output weights. Multiply D @ V.T entry by entry by (Z > 0) for the hidden totals. There is no second division.',
    tests: `_x = np.array([[1., 0.], [0., 1.], [1., 1.]])
_z = np.array([[1., -2., 0.], [-0.2, 1., 0.2], [0.3, -1., 2.]])
_h = np.maximum(0, _z)
_v = np.array([[0.3, -0.5], [0.5, 0.1], [-0.2, 0.2]])
_p = softmax(_h @ _v)
_y = np.eye(2)[[1, 0, 0]]
_d = (_p - _y) / len(_x)
_g = (_d @ _v.T) * (_z > 0)
_expected = (_x.T @ _g, _g.sum(axis=0), _h.T @ _d, _d.sum(axis=0))
_grads = backward(_x, _y, _z, _h, _p, _v)
assert len(_grads) == 4, "Return dW, db, dV and dc in order."
for _j in [3, 2, 1, 0]:
    _name = ["W", "b", "V", "c"][_j]
    assert np.shape(_grads[_j]) == _expected[_j].shape, f"The slope for {_name} must match the parameter shape."
    assert np.allclose(_grads[_j], _expected[_j]), ("Subtract targets from probabilities and divide by the number of images once. Check H.T @ D and the column sums." if _j >= 2 else "Multiply D by V.T with @, then apply the ReLU gate with *. Keep only positive totals.")`,
    takeaway:
      'The first image contributes about −0.335. The second has true digit 0, so it pushes against digit 1 by about +0.288. Added together, dV[0, 1] is about −0.047. A training step would raise that weight a little. Next, use real pictures.',
  },
]
