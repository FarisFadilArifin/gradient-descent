import type { NumpyLesson } from './numpyLessons.ts'
import { digitSetup, digitFunctions, digitTrain, digitReport } from './digitSetup.ts'

const join = (...blocks: string[]) => blocks.join('\n\n')

function exercise(starter: string, ...answers: string[]) {
  let n = 0
  return { starter, solution: starter.replace(/\.\.\./g, () => answers[n++]) }
}

const update = `Z, H, P = forward(xb, W, b, V, c)
    Y = one_hot(yb, V.shape[1])
    dW, db, dV, dc = backward(xb, Y, Z, H, P, V)`

const batchStep = `def batch_step(X, y, ids, W, b, V, c, rate):
    xb = ...
    yb = ...
    ${update}
    W = ...
    b = b - rate * db
    V = ...
    c = c - rate * dc
    return W, b, V, c

ids = np.array([0, 1, 2])
W, b, V, c = initialize(784, 32, 10)
Y = one_hot(y_train[ids], 10)
Z, H, P = forward(X_train[ids], W, b, V, c)
print("Loss before", loss(P, Y))
W, b, V, c = batch_step(X_train, y_train, ids, W, b, V, c, 0.1)
Z, H, P = forward(X_train[ids], W, b, V, c)
print("Loss after", loss(P, Y))`

const epochLoop = `def train(X, y, W, b, V, c, epochs=5, rate=0.1, batch_size=64):
    rng = np.random.default_rng(42)
    for epoch in range(epochs):
        order = ...
        for start in ...:
            ids = ...
            # One batch_step from lesson 30, written out here.
            xb = X[ids]
            yb = y[ids]
            ${update.replaceAll('\n    ', '\n            ')}
            W = W - rate * dW
            b = b - rate * db
            V = V - rate * dV
            c = c - rate * dc
    # Both loops are over. Send the four trained arrays back.
    return W, b, V, c

X = X_train[:8]
y = y_train[:8]
W, b, V, c = initialize(784, 32, 10)
... = train(X, y, W, b, V, c, epochs=3, batch_size=3)
Z, H, P = forward(X, W, b, V, c)
print("Loss after 3 epochs", loss(P, one_hot(y, 10)))`

const tinyBatch = `_X = np.array([[1.,0.],[0.,1.],[1.,1.],[0.3,0.2],[0.,0.]])
_y = np.array([2,0,1,2,0])
_params = initialize(2, 4, 3)`

const batchChecks = `${tinyBatch}
for _ids, _rate in [(np.array([3,0,2]),0.03), (np.array([1]),0.12)]:
    _xb = _X[_ids]
    _Y = one_hot(_y[_ids], 3)
    _Z, _H, _P = forward(_xb, *_params)
    _grads = backward(_xb, _Y, _Z, _H, _P, _params[2])
    _got = batch_step(_X, _y, _ids, *(p.copy() for p in _params), _rate)
    for _name, _value, _param, _grad in zip(("W","b","V","c"), _got, _params, _grads, strict=True):
        assert np.shape(_value) == _param.shape and np.allclose(_value, _param - _rate * _grad), f"Check {_name}. Select X and y with the same ids. Subtract rate times the matching gradient exactly once."`

const epochChecks = `_trained = train(X_train[:8], y_train[:8], *initialize(784, 32, 10), epochs=3, batch_size=3)
for _name, _actual, _expected in zip(("W", "b", "V", "c"), (W, b, V, c), _trained):
    assert np.shape(_actual)==_expected.shape and np.allclose(_actual, _expected), f"Save the trained {_name}. Put W, b, V, c in that order to the left of = train."
${tinyBatch}
for _epochs, _batch_size in [(1,3),(3,2),(2,8)]:
    _rng = np.random.default_rng(42)
    _ref = _params
    for _ in range(_epochs):
        _order = _rng.permutation(len(_X))
        for _offset in range(0, len(_X), _batch_size):
            _rows = _order[_offset:_offset + _batch_size]
            _z, _h, _p = forward(_X[_rows], *_ref)
            _d = backward(_X[_rows], one_hot(_y[_rows],3), _z, _h, _p, _ref[2])
            _ref = tuple(a - 0.13 * g for a,g in zip(_ref,_d))
    _got = train(_X, _y, *(p.copy() for p in _params), _epochs, 0.13, _batch_size)
    assert all(np.shape(a)==b.shape and np.allclose(a,b) for a,b in zip(_got,_ref,strict=True)), "Shuffle all row numbers once per epoch. Keep the last short batch and carry each update into the next batch."`

const projectStubs = `def initialize(inputs, hidden, classes, seed=42):
    # Use seed for repeatable random weights and start biases at zero.
    # Return W, b, V, c. Use the sizes above, even on tiny tests.
    ...

def softmax(S):
    # Shift each row for safety. Return probabilities per row.
    ...

def forward(X, W, b, V, c):
    # Return hidden totals Z, ReLU signals H and probabilities P.
    ...

def one_hot(y, classes):
    # One 1 per row, in the correct column. Keep all classes.
    ...

def loss(P, Y):
    # Protect log from zeros. Return the mean cross-entropy.
    ...

def backward(X, Y, Z, H, P, V):
    # Average once. Return dW, db, dV, dc before any updates.
    ...

def train(X, y, W, b, V, c, epochs=5, rate=0.1, batch_size=64):
    # Create np.random.default_rng(42) once before both loops.
    # Per epoch, shuffle all row numbers with rng.permutation.
    # Per batch, pick matching rows, predict, get slopes and update.
    # After both loops, return the trained W, b, V, c.
    ...

# Start the final part at the left edge.
# Initialize 784 inputs, 32 hidden neurons and 10 outputs.
# Train with X_train and y_train. Save the returned W, b, V, c.
# Predict on X_test. Compare with y_test and print your accuracy.
# Use a fraction (at least 2 decimal places) or a percentage.
...`

export const digitProjectLessons: NumpyLesson[] = [
  {
    idea: 'Must we look at all 5,000 pictures before improving a single weight? We can learn from just three pictures, then use the improved weights on the next group. A group used for one update is a mini-batch.',
    example:
      'ids = [0, 1, 2]   row numbers\n xb = X[ids]      3 × 784 pixels\n yb = y[ids]      digits 5, 0, 4\n  Y = one_hot(yb, 10)\n\nP and Y both have 3 rows, 10 columns.\n3 pictures → 1 set of slopes → 1 update',
    explain:
      'Row 0 shows a 5. Use the same ids to select both the pictures (xb) and the answers (yb). The b at the end means “this batch.” V.shape[1] gives the number of output columns, so one_hot knows how many targets to make per picture.\n\nRun forward for the predictions P. Compare P with the targets Y in backward to get the average slopes. Subtract each slope times the learning rate once. For a weight of 0.4, slope −0.2 and rate 0.1, the new weight is 0.4 − 0.1 × (−0.2) = 0.42.',
    task: 'In batch_step, select the matching images and labels. Update W and V as we did for the biases b and c. Run the code. Why do we call forward again on the same three pictures?',
    ...exercise(
      join(digitSetup, digitFunctions, batchStep),
      'X[ids]',
      'y[ids]',
      'W - rate * dW',
      'V - rate * dV',
    ),
    hint: 'Uppercase X holds images. Lowercase y holds labels. Use the same square brackets with ids for both. Pair W with dW and V with dV. V.shape[1] counts output columns, one per digit.',
    tests: batchChecks,
    takeaway:
      'The old predictions stayed in P until we called forward again. With the new weights and biases, the loss for those same three images fell from about 2.84 to 0.91. Other handwriting may still be hard to read.',
  },
  {
    idea: 'An epoch is one trip through the training set. Shuffle the row numbers first, then take one group at a time. Each image gets one turn per epoch. A new order next time puts different examples together.',
    example:
      '8 images, up to 3 per batch\n\nPosition    0 1 2 3 4 5 6 7\nRow number  3 4 2 7 6 1 5 0\n\norder[0:3]  3 4 2\norder[3:6]        7 6 1\norder[6:9]              5 0',
    explain:
      'Create the random generator once before training. Each trip around the outer loop calls rng.permutation(8) to shuffle row numbers 0 through 7. Starting the generator over inside that loop would repeat the first shuffle.\n\nThe inner loop runs once per batch. range(0, 8, 3) means start at 0, stop before 8 and step by 3. At start = 3, order[3:6] takes positions 3, 4 and 5. That gives rows 7, 6 and 1. The final slice ends beyond the list, so Python takes the two remaining rows.\n\nIndent the updates inside both loops. Move return back to four spaces, level with the first for. Otherwise training can end after just one batch or one epoch.',
    task: 'In train, shuffle all len(X) rows. Make range step by batch_size and slice order from start up to start + batch_size. At the bottom, save all four results from train in their original names so forward uses the learned values. How many updates do three epochs give?',
    ...exercise(
      join(digitSetup, digitFunctions, epochLoop),
      'rng.permutation(len(X))',
      'range(0, len(X), batch_size)',
      'order[start:start + batch_size]',
      'W, b, V, c',
    ),
    hint: 'Use rng.permutation(len(X)) and range(0, len(X), batch_size). Inside square brackets, separate start and start + batch_size with a colon. Assign the result of train to W, b, V, c just like the result of initialize.',
    tests: epochChecks,
    takeaway:
      'Three epochs give nine updates in this example. For 5,000 images and batches of 64, each epoch takes 78 full batches and one last batch of 8. Five epochs give 395 updates.',
  },

  {
    idea: 'A friend asks what digit the network saw. Should you answer “0.7” or “1”? The probability tells you how much of the row went to an answer. Its column number tells you which digit that answer represents.',
    example:
      'Try just three possible digits.\n\nDigit       0      1      2\nPhoto A    0.1    0.7    0.2\nPhoto B    0.9    0.1    0.0\n\nLargest values     0.7, 0.9\nWinning columns      1,   0',
    explain:
      'For photo A, 0.7 is in column 1 because we count from zero. np.argmax finds the position of the largest value. With axis=1 it looks across each picture’s row. Without an axis you would get just one position for the entire table.\n\nIn the real network, Z, H, P = forward(X_test, W, b, V, c) gives us P for every test picture. Here we saved just three rows of P. Each bar is one column. Before you switch to image 8, guess whether its tallest bar will match its label.',
    task: 'Write predict to return the winning column in each row of P with np.argmax. Compare the three printed digits with the three labels. Which picture did the model misread?',
    ...exercise(
      `import numpy as np

def predict(P):
    return ...

# Saved probabilities for held-out images 0, 1 and 8
P = np.array([
    [0.0001, 0.0000, 0.0001, 0.0033, 0.0000,
     0.0000, 0.0000, 0.9939, 0.0003, 0.0022],
    [0.0394, 0.0002, 0.7003, 0.0079, 0.0000,
     0.0170, 0.2289, 0.0000, 0.0062, 0.0000],
    [0.0309, 0.0000, 0.0557, 0.0001, 0.0161,
     0.0055, 0.8836, 0.0001, 0.0079, 0.0003],
])
print("Predictions", predict(P))
print("Labels", np.array([7, 2, 5]))`,
      'np.argmax(P, axis=1)',
    ),
    hint: 'Pass P as the first input to np.argmax. Set axis=1 so each picture gets its own decision. np.max gives the size of the winning value instead of its position.',
    tests: `for _P in [np.array([[0.1,0.7,0.2],[0.9,0.1,0.0]]), np.array([[0.02,0.01,0.03,0.94]])]:
    _pred = predict(_P)
    assert np.array_equal(_pred, _P.argmax(axis=1)), "Return one digit index per row. Check that you used argmax across columns." `,
    takeaway:
      'The guesses are 7, 2 and 6. The last picture shows a 5, even though the network gave 6 about 88% of the probability. A large winning value is no guarantee of a correct answer.',
  },
  {
    idea: 'The question now is how well the network reads handwriting it has never trained on. Use the 1,000 pictures we set aside before training. Make every prediction from the pixels alone. Then count how often the prediction matches the label.',
    example:
      'Labels       7   2   1   0\nPredictions  7   2   4   0\nMatch?       1   1   0   1\n\n3 correct ÷ 4 pictures = 0.75\n0.75 × 100 = 75% accuracy',
    explain:
      'A single = stores a value. A double == asks whether two values are equal. Comparing guesses == labels checks matching positions. In the example you get [True, True, False, True]. Keep both lists flat. With ten pictures, both shapes should be (10,).\n\nnp.mean counts True as 1 and False as 0. Averaging gives the fraction correct. Multiply by 100 to display a percentage. Would the first five pictures give you the same impression as all 1,000?',
    task: 'Calculate the accuracy on the first ten held-out images from our saved run. Complete both lines of accuracy. Return the fraction so the print line can convert it to a percentage.',
    ...exercise(
      `import numpy as np

def accuracy(guesses, labels):
    matches = ...
    return ...

guesses = np.array([7, 2, 1, 0, 4, 1, 4, 9, 6, 9])
labels  = np.array([7, 2, 1, 0, 4, 1, 4, 9, 5, 9])
print("Accuracy", 100 * accuracy(guesses, labels), "%")`,
      'guesses == labels',
      'np.mean(matches)',
    ),
    hint: 'Compare guesses and labels with ==. Average the resulting matches with np.mean. For two matches out of four, the function should give 0.5.',
    tests: `for _g, _y, _expected in [([1,3,5],[1,3,0],2/3),([5,4],[4,5],0),([8],[8],1)]:
    _value = accuracy(np.array(_g),np.array(_y))
    assert np.shape(_value)==() and np.isclose(_value,_expected), "Compare each guess to its own label and return the fraction correct, before multiplying by 100."`,
    takeaway:
      'The first ten give 90%. The full set gives 89% in our saved run. A different model or set of pictures can score differently. If you use these results to tune your model, set aside a fresh test set for the final evaluation.',
  },
  {
    idea: 'An accuracy of 89% leaves 110 mistakes in 1,000 pictures. Which digits get mixed up? A confusion matrix counts each combination of true label and predicted digit. Look along the row of the true label to see where its guesses went.',
    example:
      'True labels  3   5   3   3   5\nPredictions  5   5   3   5   3\n\n             Guess 3   Guess 5\nTrue 3          1         2\nTrue 5          1         1',
    explain:
      'Read the row first. In the five-picture example the row for 3 and column for 5 meet at 2. The reverse happened just once. Cells with matching row and column digits count correct answers.\n\nFor a real 3 read as 5, ask two questions at each position. Is the label 3? Is the guess 5? Put each comparison in parentheses and join them with & to require both. The result is [True, False, False, True, False]. np.sum counts the two matches.',
    task: 'Write count_pair for the five-picture example. Use the arguments actual and predicted so the same function can check either direction. Read both printed counts against the table.',
    ...exercise(
      `import numpy as np

def count_pair(labels, guesses, actual, predicted):
    selected = ...
    return ...

labels  = np.array([3, 5, 3, 3, 5])
guesses = np.array([5, 5, 3, 5, 3])
print("3 read as 5", count_pair(labels, guesses, 3, 5))
print("5 read as 3", count_pair(labels, guesses, 5, 3))`,
      '(labels == actual) & (guesses == predicted)',
      'np.sum(selected)',
    ),
    hint: 'Place & between (labels == actual) and (guesses == predicted). Sum the True entries with np.sum. A cell may have a count of zero.',
    tests: `_labels = np.array([8,3,8,8,3,8])
_guesses = np.array([3,3,8,3,0,3])
for _a,_p,_expected in [(8,3,3),(3,8,0),(8,8,1),(3,0,1)]:
    _count = count_pair(_labels,_guesses,_a,_p)
    assert np.shape(_count)==() and _count==_expected, "Use the true label for the row and the predicted digit for the column. Count only positions that satisfy both conditions."`,
    takeaway:
      'When you finish lesson 35, bring this function into your program. If you named the winning digits predictions, try count_pair(y_test, predictions, 3, 5). Does your network make the same mistake more often in one direction?',
  },
  {
    idea: 'Can you train a network that reads a digit you draw? Try the drawing pad, then build the network behind it. The guided starter loads the images, scales the pixels and separates the test pictures. You write the seven functions that learn from the data and make predictions.',
    example:
      'One batch of 64 pictures\n\nX       64 × 784   pixels\nZ, H    64 × 32    totals, signals\nP       64 × 10    probabilities\nY       64 × 10    targets\n\nEach slope matches its weight or bias\nW, dW  784 × 32      b, db   32\nV, dV   32 × 10      c, dc   10',
    explain:
      'Inside train, pick a batch of pictures and matching labels. Run forward to get Z, H and P. Turn those labels into Y with one_hot. The loss function measures the mistake. The backward function already knows how that loss changes, so it uses the arrays directly to find the four slopes. Update all four arrays before the next batch.\n\nWhen you draw, there is no label. The pad needs just the learned weights and biases and a single row of 784 pixels. Which column of P will win?',
    task: 'Write the functions using their inputs so they also work on small examples. In train, create np.random.default_rng(42) once before both loops. Use it to shuffle the row numbers once per epoch.\n\nAt the left edge after the functions, initialize 784 inputs, 32 hidden neurons and 10 outputs. Train on X_train and y_train with the defaults. Keep the four returned arrays as W, b, V, c.\n\nRun forward on X_test. Take one winning digit per row and compare with y_test. Print accuracy as a fraction with at least two decimal places or as a percentage. Aim for 70% or more.',
    starter: join(digitSetup, projectStubs),
    solution: join(digitSetup, digitFunctions, digitTrain, digitReport),
    hint: 'Revisit lessons 24–26 for initialize, softmax and forward, 27–29 for targets, loss and gradients, and 30–31 for train. Start the final block with W, b, V, c = initialize(784, 32, 10). Replace these four values with the result of train. Call forward again, then take np.argmax(P, axis=1) and compare the guesses with y_test as in lessons 32–33.',
    tests: `_digit_P = forward(X_test, W, b, V, c)[2]
assert np.shape(_digit_P)==(1000,10), "Return ten probabilities per picture for all 1,000 held-out images."
assert np.isfinite(_digit_P).all() and np.all(_digit_P >= 0) and np.allclose(_digit_P.sum(axis=1),1), "Check softmax. Each row needs finite, nonnegative probabilities adding to one."
_digit_accuracy = np.mean(np.argmax(_digit_P,axis=1)==y_test)
assert _digit_accuracy >= 0.70, f"Accuracy is {100*_digit_accuracy:.1f}%. Check the shuffled labels, subtract each gradient once, and keep the trained parameters for the final prediction."
assert _out.strip(), "Print your accuracy on the held-out images."`,
    takeaway:
      'You built a digit recognizer from pixels, matrix operations and gradients. Try a digit in your own handwriting. Its size, position and stroke thickness can differ from the training pictures. Compare a few variations to see which changes affect the guess.',
  },
]
