import { ArrowUpRight } from 'lucide-react'
import { StudyLayer } from './StudyLayer'
import { PythonEditor } from './PythonExample'

type Dive = {
  title: string
  predict: string
  trace: string
  code: string
  observe: string
  tryNext: string
  test: string
  paper: string
  url: string
}

const experiments: Record<string, Dive> = {
  lstm: {
    title: 'Close the output for one step. What changes later?',
    predict:
      'Both runs start with 0.8 in memory. In one run, hide the first output. Reopen the gate for every later step. Will the two memories still agree at the end?',
    trace:
      'Each gate reads the current event and the previous visible output. A sigmoid turns its score into a fraction between 0 and 1. The constants below make the first step match the example above. Keep 0.85 × 0.8 and add 0.25 × 0.4. Both cells store 0.78.',
    code: `from math import atanh, exp, log, tanh

def sigmoid(x):
    return 1 / (1 + exp(-x))

events = [0, 0.6, -0.2, 0]

def run(initial, hide_first=False):
    cell, visible = initial, 0
    direct = 1
    rows = []
    for step, x in enumerate(events):
        # All gates read the previous visible state.
        keep = sigmoid(log(0.85/0.15) - x + 0.4*visible)
        write = sigmoid(-log(3) + x - 0.3*visible)
        proposal = tanh(atanh(0.4) + x + 0.5*visible)
        show = sigmoid(log(3) + x + 0.2*visible)
        if hide_first and step == 0:
            show = 0
        cell = keep*cell + write*proposal
        visible = show*tanh(cell)
        direct *= keep
        rows.append((cell, visible))
    return rows, direct

usual, direct = run(0.8)
hidden, _ = run(0.8, hide_first=True)
print("step   usual (cell, shown)   hidden once")
for i, (a, b) in enumerate(zip(usual, hidden), 1):
    print(i, tuple(round(v, 3) for v in a),
          tuple(round(v, 3) for v in b))
assert usual[0][0] == hidden[0][0]

# How much does the final cell change per unit of starting memory?
def last(start):
    return run(start)[0][-1][0]

eps = 0.0001
full = (last(0.8 + eps) - last(0.8 - eps)) / (2 * eps)
print("Direct path", round(direct, 4))
print("All paths", round(full, 4))`,
    observe:
      'At step one, the usual output is 0.490 and the hidden output is 0. At step two, the gates now read different inputs. The stored values separate to 0.910 and 0.882. Hiding the output spared the current memory but changed the next decision.',
    tryNext:
      'The direct path multiplies the four forget gates and gives 0.5286. The last lines nudge the initial memory up and down, then measure the final change per unit of that nudge. This gives 0.5798 because the earlier output also changes later gates. Set visible = 0 just before keep in the loop and run again. The two sensitivities should agree.',
    test: 'On a trained model, save both the cell and visible state at each step. Hide one output coordinate for one step and resume the sequence. Compare the final prediction and the gradient back to the initial cell. A short delay can mask a problem that appears only after many steps.',
    paper: 'Greff et al. · Which parts of an LSTM matter?',
    url: 'https://arxiv.org/abs/1503.04069',
  },
  gru: {
    title: 'Does resetting the candidate erase the past?',
    predict:
      'A busy signal starts at 0.8. Close the reset gate for just the first event. Can the model still predict a busy period?',
    trace:
      'A GRU uses its old state twice. One copy helps form the candidate. The other travels along a direct path. With reset closed the candidate is −0.4. Keeping 75% of the old state gives 0.75 × 0.8 + 0.25 × (−0.4) = 0.5. Closing the direct path as well would leave just −0.4.',
    code: `from math import atanh, exp, log, tanh

def sigmoid(x):
    return 1 / (1 + exp(-x))

events = [0, -0.5, -0.2, 0.6]

def run(close_reset=False, close_carry=False):
    state = 0.8
    rows = []
    for step, x in enumerate(events):
        reset = sigmoid(0.5*x + state)
        keep = sigmoid(log(3) + 0.5*(state - 0.8) - x)
        if step == 0 and close_reset:
            reset = 0
        if step == 0 and close_carry:
            keep = 0
        proposal = tanh(atanh(-0.4) + x + reset*state)
        state = keep*state + (1 - keep)*proposal
        rows.append(state)
    return rows

usual = run()
reset_only = run(close_reset=True)
both = run(close_reset=True, close_carry=True)
print("step   usual   reset shut   both shut")
for i, row in enumerate(zip(usual, reset_only, both), 1):
    print(i, *(round(value, 3) for value in row))`,
    observe:
      'Compare the last two columns. Both block the old state from entering the first candidate. Only the final column also blocks the direct path. Even after the gates resume normal operation, the two runs end on opposite sides of zero.',
    tryNext:
      'Set the initial state to 0.2. The reset-only column can still change because the direct contribution and the keep gate both read that state. The first value with both paths closed stays −0.4. This isolates which route carries information.',
    test: 'When comparing implementations, first check which term the update gate multiplies. Then check whether the reset acts before or after the hidden matrix. Multiplying a single number can conceal this difference. Use two state coordinates, unequal gates and a matrix that mixes the coordinates to expose it.',
    paper: 'Cho et al. · The original gated recurrent encoder and decoder',
    url: 'https://arxiv.org/abs/1406.1078',
  },
  resnet: {
    title: 'Bypass a whole block without retraining',
    predict:
      'Three inputs pass through the same three residual blocks. Each input has two class scores. The larger score wins. Which prediction will change when the middle block disappears?',
    trace:
      'Each block mixes the two inputs, replaces negative results with zero, mixes again and adds the original input. For the first example, the first block adds 0.2 to 0.8. The last line of the network subtracts the second score from the first. A positive difference picks the first class.',
    code: `def multiply(matrix, x):
    return [sum(w*v for w, v in zip(row, x)) for row in matrix]

# Each pair contains an input matrix and an output matrix.
blocks = [
    ([[1, 0], [0, 1]], [[0.25, 0], [0, -0.125]]),
    ([[0, 1], [1, 0]], [[0.4, 0], [-0.1, 0]]),
    ([[1, -1], [-1, 1]], [[0.2, 0], [0, 0.2]])
]

def forward(x, bypass=None):
    for index, (first, second) in enumerate(blocks):
        if index == bypass:
            continue
        hidden = [max(0, v) for v in multiply(first, x)]
        correction = multiply(second, hidden)
        x = [old + change for old, change in zip(x, correction)]
    return x[0] - x[1]

samples = [[0.8, 0.4], [0.35, 0.7], [0.1, 0.7]]
skip = 1  # 0 = first, 1 = middle, 2 = last
print("input     full     bypass     changed?")
for sample in samples:
    full = forward(sample)
    reduced = forward(sample, skip)
    flip = (full > 0) != (reduced > 0)
    print(sample, round(full, 4), round(reduced, 4), flip)`,
    observe:
      'The first example stays positive. The second goes from +0.1575 to −0.21 and switches class. The third stays negative despite a larger change in its score. A prediction changes only when the difference crosses the decision boundary.',
    tryNext:
      'Change skip to 2. The last block adds 20% of the winning margin to the winning score. Removing it changes confidence without changing the winner. Now try skip = 0. Compare the effect of removing different blocks at the same depth of network.',
    test: 'Freeze a trained ResNet and a comparable plain network. Use evaluation mode so batch statistics stay fixed. Temporarily replace one whole same-shape block with the identity, evaluate the same labeled images, then restore it. Record both changed predictions and correct predictions. Exclude downsampling blocks or preserve their projection. A class flip can fix an error too.',
    paper: 'He et al. · Identity Mappings in Deep Residual Networks',
    url: 'https://arxiv.org/abs/1603.05027',
  },
  cbam: {
    title: 'Swap the two gates and recalculate the mask',
    predict:
      'Two maps highlight a vertical stripe and a horizontal scratch. Multiplying by two fixed numbers gives the same result in either order. Does this still hold when the model chooses those numbers from the image?',
    trace:
      'First calculate the average and peak of each map. Pass both pairs through the same small network, add its scores and apply a sigmoid. That gives one weight per map. Then compare the two weighted maps at each location. A sliding filter uses their local averages and peaks to choose a weight per pixel.',
    code: `from math import exp

def sigmoid(x):
    return 1 / (1 + exp(-x))

# Two 3 × 3 maps, stored one row after another.
maps = [[0, 0.5, 0, 0, 0.9, 0, 0, 0.5, 0],
        [0, 0, 0, 0.6, 0.3, 0.6, 0, 0, 0]]

def shared(pair):
    # Two inputs, one hidden unit, two outputs.
    hidden = max(0, pair[0] - 0.5*pair[1])
    return [2*hidden, -hidden]

def channels(data):
    avg = shared([sum(m)/len(m) for m in data])
    peak = shared([max(m) for m in data])
    gates = [sigmoid(a+b) for a, b in zip(avg, peak)]
    return [[v*g for v in m] for m, g in zip(data, gates)]

def spatial(data):
    pairs = list(zip(*data))
    means = [sum(p)/2 for p in pairs]
    peaks = [max(p) for p in pairs]
    gates = []
    for i in range(9):
        row, col = divmod(i, 3)
        # Convolve the two summaries. Zero outside the map.
        score = 2*peaks[i] - 0.5
        for y in range(row-1, row+2):
            for x in range(col-1, col+2):
                if 0 <= y < 3 and 0 <= x < 3:
                    score -= 0.4*means[3*y+x]
        gates.append(sigmoid(score))
    return [[v*g for v, g in zip(m, gates)] for m in data]

normal = spatial(channels(maps))
reversed_order = channels(spatial(maps))
print("first map   normal   reversed")
for i, (a, b) in enumerate(zip(normal[0], reversed_order[0])):
    if maps[0][i] > 0:
        print(divmod(i, 3), round(a, 4), round(b, 4))`,
    observe:
      'Read row (1, 1), the center of this zero-based grid. Channel first leaves a response of 0.4634 from the original 0.9. Spatial first leaves 0.4270. Reversing the gates changes the numbers used to calculate the second gate. This tiny example uses a 3 × 3 spatial filter so you can trace every pixel. The paper uses 7 × 7.',
    tryNext:
      'Replace both 0.6 values in the second map with 0. The first map has exactly the same inputs as before, yet its output can change. The channel network reads both maps, and the spatial filter reads their summaries.',
    test: 'For a trained model, compare a plain block, either gate alone and both possible orders. Train each variant with the same data split and several matching seeds. Report accuracy or segmentation overlap alongside runtime. Swapping gates only after training measures sensitivity to that intervention, not how well the other order could learn.',
    paper: 'Woo et al. · Channel and spatial attention experiments',
    url: 'https://arxiv.org/abs/1807.06521',
  },
}

export function ArchitectureDive({ id }: { id: string }) {
  const dive = Object.hasOwn(experiments, id) ? experiments[id] : undefined
  if (!dive) return null
  return (
    <StudyLayer id="mechanism" label="Experiment" title={dive.title}>
      <p>
        <strong>Before you run it. </strong>
        {dive.predict}
      </p>
      <p>{dive.trace}</p>
      <p>These small weights were chosen by hand. Each run uses the same weights.</p>
      <PythonEditor key={id} slug={'model-' + id + '-experiment'} code={dive.code} />
      <h3>Read the result</h3>
      <p>{dive.observe}</p>
      <p>
        <strong>Change one thing. </strong>
        {dive.tryNext}
      </p>
      <h3>Test a trained model</h3>
      <p>{dive.test}</p>
      <a className="modelPaper" href={dive.url} target="_blank" rel="noreferrer">
        {dive.paper} <ArrowUpRight size={16} />
      </a>
    </StudyLayer>
  )
}
