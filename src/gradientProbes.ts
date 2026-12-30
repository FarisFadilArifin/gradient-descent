// Small counterexamples. Each one changes just one part of a training rule.
export const gradientProbes: Record<
  string,
  { title: string; prompt: string; code: string; output: string; why: string }
> = {
  activations: {
    title: 'Why does a deeper ReLU network go quiet?',
    prompt:
      'Start with a signal whose average squared size is 1. Each layer combines 64 inputs. Assume independent, centered weights and symmetric pre-activations. Predict what happens if ReLU removes half the squared signal at every layer.',
    code: `width = 64
for variance in (1 / width, 2 / width):
    energy = 1.0
    for layer in range(8):
        energy *= width * variance * 0.5
    print("Mean square after 8 layers", round(energy, 6))`,
    output: 'Mean square after 8 layers 0.003906\nMean square after 8 layers 1.0',
    why: 'A variance of 2 divided by the input count offsets the expected halving. This is the idea behind He initialization. Change the depth to 16. The calculation predicts an average across random starts. A particular run can still drift.',
  },
  backpropagation: {
    title: 'Can two strong paths give a zero gradient?',
    prompt:
      'One branch passes x straight through. The other subtracts x. Does the first layer get a useful signal when the prediction is wrong? Try changing the branch slope to −0.9.',
    code: `x, target = 3, 1
slope = -1.0
prediction = x + slope * x
g = prediction - target  # half squared error
print("Direct", g)
print("Branch", g * slope)
print("Input gradient", g + g * slope)
print("Slope gradient", g * x)`,
    output: 'Direct -1.0\nBranch 1.0\nInput gradient 0.0\nSlope gradient -3.0',
    why: 'The input gradient cancels at this single addition. The branch weight can still learn. A zero gradient can come from cancellation in one step or from repeated shrinkage over many steps.',
  },
  optimizers: {
    title: 'Can clipping reverse the update?',
    prompt:
      'Two equal batches give one weight gradients +10 and −2. You want one update using their mean. Compare clipping the batches separately with clipping after averaging. Then replace −2 with −0.5.',
    code: `gradients = [10, -2]
def clip(g):
    return max(-1, min(1, g))
def mean(xs):
    return sum(xs) / len(xs)
print("Clip first", mean([clip(g) for g in gradients]))
print("Average first", clip(mean(gradients)))
gradients = [10, -2, -2]
print("Clip first", round(mean([clip(g) for g in gradients]), 3))
print("Average first", clip(mean(gradients)))`,
    output: 'Clip first 0.0\nAverage first 1\nClip first -0.333\nAverage first 1',
    why: 'Clipping changes the relative influence of the batches. Add one more negative batch and even the sign changes. To reproduce one large-batch gradient, weight each batch by its example count, accumulate at fixed weights and clip the final mean once.',
  },
  recurrent: {
    title: 'Does carrying memory carry the gradient too?',
    prompt:
      'The model keeps 90% of its state at each of six words. At word three, a training program can copy the state as a constant. Predict the final state and its sensitivity to the first state.',
    code: `for cut in (False, True):
    state, sensitivity = 1.0, 1.0
    for word in range(1, 7):
        state *= 0.9
        sensitivity *= 0.9
        if cut and word == 3:
            sensitivity = 0.0  # detach the state
    print("Value", round(state, 6), "gradient", round(sensitivity, 6))`,
    output: 'Value 0.531441 gradient 0.531441\nValue 0.531441 gradient 0.0',
    why: 'This is truncated backpropagation through time. The next window still sees the memory, but its loss cannot send credit through the cut. Raise 0.9 to 1 in both lines. The cut still blocks the gradient.',
  },
  lstm: {
    title: 'Can the cell remember while the output goes quiet?',
    prompt:
      'An LSTM reads a stored value through h = o × tanh(c). Hold the output gate o fixed. Compare the gradient into memory through this readout with the direct path that carries memory to the next step.',
    code: `from math import tanh
forget = 0.95
for cell, gate in [(0, 1), (4, 1), (0, 0.01)]:
    read = gate * (1 - tanh(cell)**2)
    print("Read slope", round(read, 5), "carry slope", forget)`,
    output:
      'Read slope 1.0 carry slope 0.95\nRead slope 0.00134 carry slope 0.95\nRead slope 0.01 carry slope 0.95',
    why: 'A large cell value can saturate tanh. A nearly closed output gate can hide even an unsaturated cell. Both weaken the current readout while the direct carry path remains open. The full gradient also includes paths through the gates.',
  },
}
