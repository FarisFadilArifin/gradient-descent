import { dataSetup, digitFunctions, digitReport, digitTrain } from './digitSetup.ts'

export const rebuildStarter = dataSetup + '\n\n# Start here with images and labels.\n'
export const rebuildTask =
  'Turn images into rows of 784 values from 0 to 1. Save the first 5,000 rows and labels as X_train and y_train, the rest as X_test and y_test. Run a check. Then write the seven functions in order and check them as you go. Finally train a 784 → 32 → 10 network and print your accuracy on X_test as a fraction or percentage.'

// Use the actual interfaces as the brief so the independent exercise stays in sync.
const blocks = [...digitFunctions.split('\n\n'), digitTrain, digitReport]
const functions = blocks.slice(0, -1).map((block) => block.split('(')[0].slice(4))
const hints: [number, string][] = [
  [
    24,
    'Make one column per receiving neuron. Start each bias at zero. Use the same random generator for both weight tables.',
  ],
  [
    26,
    'Work across each row. Subtract its largest score, exponentiate and divide by the row total. Keep each total as a column.',
  ],
  [
    25,
    'Use the two weighted sums from the lamp. Apply ReLU after the first sum and softmax after the second. Return Z, H and P.',
  ],
  [
    27,
    'Make one row for each possible digit with np.eye. Select the rows named by the labels, including repeats.',
  ],
  [
    28,
    'Keep probabilities above zero for the log. Use Y to pick the penalty for each correct digit, then average over pictures.',
  ],
  [
    29,
    'Start with the difference between probabilities and targets, divided by the batch size. Use the original V to carry it backward. Return dW, db, dV and dc.',
  ],
  [
    31,
    'Start the generator once with seed 42. Shuffle row numbers each epoch. For each slice, pick matching images and labels, predict, find slopes and update all four arrays. Return after both loops.',
  ],
  [
    33,
    'Save the four arrays returned by train. Ask forward for probabilities on X_test. Pick the winning column in each row and average the matches with y_test.',
  ],
]
export const projectGuide = blocks.map((code, i) => ({
  code,
  name: functions[i] ?? 'test accuracy',
  lesson: hints[i][0],
  hint: hints[i][1],
  signature: functions[i] ? code.split('\n')[0].slice(4, -1) : 'Train and report accuracy',
}))

const dataChecks = `assert all(k in globals() for k in ('X_train','y_train','X_test','y_test')), "Prepare X_train, y_train, X_test and y_test first. Revisit lessons 20–23."
for _part, _pixels, _labels, _start, _end in [('training', X_train, y_train, 0, 5000), ('test', X_test, y_test, 5000, 6000)]:
    assert np.shape(_pixels)==(_end-_start,784), f"Check your {_part} rows. Flatten each picture into 784 columns."
    assert np.array_equal(_labels, labels[_start:_end]), f"Use the same slice for the {_part} labels and pictures. Leave the labels as digit numbers."
    assert np.allclose(_pixels,images[_start:_end].reshape(-1,784).astype(np.float32)/255), f"Check the {_part} pixels. Divide by 255 once and keep the original row order."`

const checks = [
  `_a = initialize(7, 12, 4, seed=15)
assert [np.shape(v) for v in _a] == [(7,12),(12,),(12,4),(4,)], "Check the four shapes. Use inputs, hidden and classes rather than fixed sizes."
assert np.std(_a[0])>0 and np.std(_a[2])>0 and np.allclose(_a[1],0) and np.allclose(_a[3],0), "Start with varied weights and zero biases."
assert all(np.allclose(a,b) for a,b in zip(_a,initialize(7,12,4,seed=15))), "Pass the seed to default_rng so the same seed repeats the starting weights."`,
  `_s=np.array([[1001.,1002.,1000.],[-2000.,-2001.,-2002.]])
assert np.allclose(softmax(_s.copy()),_ref["softmax"](_s)), "Subtract the maximum in each row and normalize that row. Keep the dimensions for both operations."`,
  `_x=np.array([[1., 0., 2.],[0., 1., -2.],[1., 2., 0.],[2., 1., 3.]])
_w,_b,_v,_c=_ref["initialize"](3,5,3)
_b+=0.15
_c+=np.array([0.,0.1,-0.2])
_z,_h,_p=_ref["forward"](_x,_w,_b,_v,_c)
for _name,_actual,_expected in zip(["hidden totals","ReLU signals","probabilities"],forward(_x,_w,_b,_v,_c),(_z,_h,_p),strict=True):
    assert np.shape(_actual)==_expected.shape and np.allclose(_actual,_expected,atol=1e-6), "Check the " + _name + " in forward. Return Z, H, P in order."`,
  `_y=np.array([1,0,1,0])
_Y=_ref["one_hot"](_y,3)
assert np.shape(one_hot(_y,3))==(4,3) and np.array_equal(one_hot(_y,3),_Y), "Use the classes argument even when one digit is absent from the batch."`,
  `assert np.isclose(loss(_p,_Y),_ref["loss"](_p,_Y)), "Sum the negative log probabilities of the correct classes, then divide by the number of examples."`,
  `_grads=_ref["backward"](_x,_Y,_z,_h,_p,_v)
for _name,_actual,_expected in zip(["dW","db","dV","dc"],backward(_x,_Y,_z,_h,_p,_v),_grads,strict=True):
    assert np.shape(_actual)==_expected.shape and np.allclose(_actual,_expected,atol=1e-6), "Check " + _name + ". Average once, using the batch size. Use the original weights."`,
  `_initial=(_w,_b,_v,_c)
for _n, _size in [(0,4), (1,4), (2,3)]:
    _trial=train(_x,_y,*(p.copy() for p in _initial),epochs=_n,rate=0.03,batch_size=_size)
    _expected_params=_ref["train"](_x,_y,*_initial,epochs=_n,rate=0.03,batch_size=_size)
    for _name,_actual,_expected in zip(["W","b","V","c"],_trial,_expected_params,strict=True):
        assert np.shape(_actual)==_expected.shape and np.allclose(_actual,_expected,atol=1e-6), ("Shuffle with seed 42 once per run. In each epoch of four pictures, update on three pictures and then on the last one. Check "+_name+"." if _size==3 else "Check the update for "+_name+". Use the given rate and number of epochs.")`,
]
function through(count: number) {
  return [
    '_ref={"np":np}',
    'exec(' + JSON.stringify(digitFunctions + '\n\n' + digitTrain) + ', _ref)',
    ...checks.slice(0, count),
  ].join('\n')
}
export const classifierChecks = dataChecks + '\n' + through(checks.length)

// No ellipses or prefilled functions in this draft. Test the finished prefix
// until the learner starts the final training and evaluation block.
export function rebuildCheckpoint(source: string) {
  const names = new Set(Array.from(source.matchAll(/^def (\w+)\s*\(/gm), (m) => m[1]))
  let count = functions.findIndex((name) => !names.has(name))
  if (count === -1) {
    if (/^[^\s#][^#\n]*=\s*train\s*\(/m.test(source)) return
    count = functions.length
  }
  const name = functions[count - 1] ?? 'data'
  const next = functions[count] ?? 'the training and accuracy report'
  return {
    name,
    program: [
      source,
      dataChecks,
      through(count),
      'print("Passed through ' + name + '. Next, write ' + next + '.")',
    ].join('\n'),
  }
}

// The browser captures print output. In a notebook learners inspect it directly.
export const reportCheck = `if "_out" in globals():
    import re as _re
    _numbers = [float(s) for s in _re.findall(r"(?<![\\w.])[-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][+-]?\\d+)?", _out)]
    assert any(abs(v-_digit_accuracy)<=0.00501 or abs(v-100*_digit_accuracy)<=0.501 for v in _numbers), "Print the accuracy on the 1,000 test images. Compare the winning column of each row with y_test and average the matches."`

export function digitCheckpoint(source: string) {
  const position = source.indexOf('...')
  if (position < 0) return
  const prefix = source.slice(0, position)
  const defs = [...prefix.matchAll(/^def (\w+)\s*\(/gm)]
  const count = defs.length - (prefix.endsWith('\n') ? 0 : 1)
  if (count < 1 || count > functions.length || defs.some((d, i) => functions[i] !== d[1])) return
  const name = functions[count - 1]
  const next = functions[count] ?? 'your training and evaluation code'
  const program = [
    prefix.slice(0, defs[count]?.index),
    through(count),
    'print("Passed through ' + name + '. Next, write ' + next + '.")',
  ].join('\n')
  return { name, program }
}
