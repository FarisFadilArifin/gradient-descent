import runs from './torchRuns.json' with { type: 'json' }

export const stages = [
  'Prepare data',
  'Build the model',
  'Forward pass',
  'Backpropagate',
  'Train and validate',
  'Test and compare',
]
export const tasks = [
  'Print one input and its target. Identify the batch dimension and explain which information must stay out of training.',
  'Sketch each transformation. Count the trainable weights and biases, then compare your count with the next cell.',
  'Predict the output shape before running this cell. Locate the operation that reduces the batch to a single loss.',
  'Predict whether the selected weight increases or decreases. Check the gradient sign and the actual change. Rerun the forward cell before repeating this update.',
  'Find the minimum validation objective. Compare the checkpoint at that epoch with the final epoch. Choose all settings before opening the test results.',
  'Check the direction of the metric. Explain why the baseline is a meaningful competitor, then design a harder holdout.',
]
export const pitfalls = [
  'If a dimension is missing, inspect one row before adding a batch axis. A class index is usually a long integer. Continuous targets use floating point.',
  'If a matrix multiplication fails, compare the last input dimension with the first layer’s in_features. Flattening time or channels too early can silently remove structure.',
  'If the loss is NaN, check torch.isfinite on inputs, outputs and targets separately. For a shape mismatch, inspect both sides before using squeeze.',
  'If a gradient is missing, check for detach or no_grad inside the forward path. Calling backward twice on the same graph requires a fresh forward pass for this exercise.',
  'Try fitting just a handful of examples to check the implementation. If training improves while validation worsens, inspect the split, reduce capacity or restore an earlier checkpoint.',
  'If predictions change after loading the weights, check eval mode, preprocessing and random draws. Keep the exact vocabulary, scaling rules and architecture with any saved model.',
]
export type Run = {
  title: string
  source: string
  path: string[]
  notes: string[]
  challenge: string
  code: string[]
  higher: boolean
  trace: {
    input: number[]
    inputShape: number[]
    output: number[]
    outputShape: number[]
    parameters: number
    counts: number[]
    firstLoss: number
    before: number
    after: number
    norm: number
    gradient: number
    name: string
    index: number
    history: number[][]
    comparison: number[][]
    alternative: string
    best_epoch: number
    metric: string
    score: number
    baseline: number
    reference_name: string
    torch: string
    samples: number[][] | number[][][]
    intermediate: number[] | number[][]
  }
}
export const training: Record<string, Run> = runs
export function sourceURL(run: Run) {
  if (run.source.includes('handwritten'))
    return 'https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_digits.html'
  if (run.source.includes('AirPassengers'))
    return 'https://stat.ethz.ch/R-manual/R-devel/library/datasets/html/AirPassengers.html'
}
export function formatValue(x: number) {
  return x !== 0 && Math.abs(x) < 0.0001 ? x.toExponential(2) : String(Number(x.toFixed(5)))
}
export function metric(run: Run, x: number) {
  return run.trace.metric.toLowerCase().includes('accuracy')
    ? (x * 100).toFixed(1) + '%'
    : formatValue(x)
}
export function verdict(run: Run) {
  const t = run.trace
  return t.score === t.baseline
    ? 'The two methods tie.'
    : t.score > t.baseline === run.higher
      ? 'The model beats the baseline on this split.'
      : 'The baseline wins on this split. Investigate the objective and the data before choosing the model.'
}
export const install = 'python -m pip install torch scikit-learn matplotlib jupyterlab'
export function trainingNotebook(slug: string) {
  const r = training[slug],
    t = r.trace
  const md = (source: string) => ({ cell_type: 'markdown', metadata: {}, source })
  const py = (source: string) => ({
    cell_type: 'code',
    execution_count: null,
    outputs: [],
    metadata: {},
    source,
  })
  const cells = [
    md(
      '# ' +
        r.title +
        '\n\n' +
        r.source +
        (sourceURL(r) ? ' · [Dataset documentation](' + sourceURL(r) + ')' : '') +
        '\n\nUse a fresh Python 3.12 kernel. Install dependencies in a terminal with `' +
        install +
        '`. Run these six cells in order on CPU. Each model starts with random weights. Check your prediction before each cell. Restart the kernel before comparing runs.\n\nReference environment · PyTorch ' +
        t.torch +
        ' · seed 17. Your results may vary slightly.\n\n[PyTorch training loop guide](https://docs.pytorch.org/tutorials/beginner/basics/optimization_tutorial.html)',
    ),
  ]
  stages.forEach((stage, i) =>
    cells.push(
      md(
        '## ' +
          (i + 1) +
          ' · ' +
          stage +
          '\n\n' +
          r.notes[i] +
          '\n\n**Your task**\n\n' +
          tasks[i] +
          '\n\n**If you get stuck**\n\n' +
          pitfalls[i],
      ),
      py(r.code[i]),
    ),
  )
  cells.push(
    md(
      '## Compare your run\n\nReference checkpoint at epoch ' +
        t.best_epoch +
        '. Held-out ' +
        t.metric +
        ' was ' +
        metric(r, t.score) +
        ' against ' +
        metric(r, t.baseline) +
        ' for the baseline. ' +
        verdict(r) +
        '\n\n## Independent build\n\n' +
        r.challenge +
        '\n\nWrite your hypothesis before you run the variant. Keep the test set out of model selection. Use a fresh holdout for a new final claim.',
    ),
    py('# Your variant goes here. Record the change, validation metric and conclusion.'),
  )
  return JSON.stringify(
    {
      nbformat: 4,
      nbformat_minor: 4,
      metadata: { kernelspec: { name: 'python3', language: 'python', display_name: 'Python 3' } },
      cells,
    },
    null,
    2,
  )
}
export function trainingScript(slug: string) {
  const r = training[slug]
  return (
    '# ' +
    r.title +
    '\n# ' +
    install +
    '\n\n' +
    r.code.map((cell, i) => '# %% ' + stages[i] + '\n' + cell).join('\n\n') +
    '\n'
  )
}
