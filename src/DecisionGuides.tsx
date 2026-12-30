import { useState } from 'react'
import { ArrowRight, FlaskConical } from 'lucide-react'
import { SizedText } from './SizedText'
import './decisionGuides.css'

type Method = {
  name: string
  mechanism: string
  cost: string
  failure: string
  lesson: string
  route: string
}

type Scenario = {
  condition: string
  call: string
  why: string
  trial: string
}

type Comparison = {
  methods: [Method, Method]
  scenarios: [Scenario, Scenario, Scenario]
}

const comparisons: Comparison[] = [
  {
    methods: [
      {
        name: 'Adam',
        mechanism:
          'Adam smooths each weight’s gradient and divides by a scale estimated from recent squared gradients. Weights can take different sized steps.',
        cost: 'Two running estimates per weight use about 800 MB for 100 million weights at 32 bits per estimate.',
        failure:
          'If loss spikes early, inspect update sizes relative to weights. Try a lower starting rate or a short warmup.',
        lesson: 'Optimizer race',
        route: 'optimizers',
      },
      {
        name: 'SGD',
        mechanism:
          'Stochastic gradient descent follows the slope of a small batch using one shared learning rate. Momentum can smooth changes in direction.',
        cost: 'Plain SGD needs no running estimates. Momentum adds one buffer per weight, about 400 MB in the same example.',
        failure:
          'If loss zigzags, inspect feature scales. Normalize inputs and tune the learning rate before adding momentum.',
        lesson: 'Gradient descent',
        route: 'gradient-descent',
      },
    ],
    scenarios: [
      {
        condition: 'Uneven gradients',
        call: 'Try Adam first',
        why: 'A tagger sees common words on every batch and rare ones only occasionally. Adam’s separate scales may help when a single rate barely moves some weights and shakes others.',
        trial:
          'Tune the rate separately for each optimizer. Compare rare-word errors and overall loss after the same training time. Prefer SGD if both scores hold up with less memory.',
      },
      {
        condition: 'Tight memory',
        call: 'Start with plain SGD',
        why: 'Your model has 100 million trainable weights and 300 MB left for optimizer state. Full-precision Adam’s two buffers exceed that budget, and even one momentum buffer is too large.',
        trial:
          'Measure peak memory and time to a target validation loss. If SGD misses the time limit, freeze some layers and measure whether Adam now fits and converges sooner.',
      },
      {
        condition: 'Loss jumps',
        call: 'Check the batch before switching',
        why: 'Both optimizers fail on exactly the same batch. An extreme input or a badly scaled loss could overwhelm either update rule.',
        trial:
          'Restore the same checkpoint and replay that batch. Compare input ranges and gradient norms with a normal batch. Correct any scaling error, then compare optimizers again.',
      },
    ],
  },
  {
    methods: [
      {
        name: 'Dropout',
        mechanism:
          'During training, dropout randomly silences some activations and scales up survivors. Other paths have to carry the prediction too.',
        cost: 'Drawing masks adds training noise and can require more steps. Standard dropout switches off during evaluation.',
        failure:
          'If the same input gives different predictions at evaluation, check the model mode and disable random input transformations.',
        lesson: 'Overfitting',
        route: 'overfitting',
      },
      {
        name: 'Weight decay',
        mechanism:
          'A decay step nudges selected weights toward zero. AdamW applies that shrinkage separately from Adam’s gradient scaling.',
        cost: 'Shrinkage is cheap per update. Its cumulative strength depends on the learning rate and number of updates.',
        failure:
          'If useful weights shrink and both losses rise, lower the decay and inspect which parameters receive it.',
        lesson: 'Regularization',
        route: 'regularization',
      },
    ],
    scenarios: [
      {
        condition: 'Fragile features',
        call: 'Try modest dropout',
        why: 'A wide classifier gets training examples right but fails when a handful of hidden units are muted. A small dropout rate encourages it to use other available clues.',
        trial:
          'Compare 0%, 10% and 25% dropout using the same split. Turn dropout off for scoring. Keep it only if validation improves across repeated runs.',
      },
      {
        condition: 'Growing weights',
        call: 'Test weight decay',
        why: 'Weight sizes keep growing as training loss falls and validation loss rises. Shrinkage directly targets that growth. A large norm alone would be weaker evidence.',
        trial:
          'Hold the schedule fixed and compare zero, weak and stronger decay. Plot validation loss beside weight norms. Keep the setting with better predictions even if another gives smaller weights.',
      },
      {
        condition: 'Both losses high',
        call: 'Ease the constraints first',
        why: 'Training and validation both stall at high error with strong decay and heavy dropout. The model may already struggle to learn useful patterns.',
        trial:
          'Test a tiny clean batch with both disabled. Add each back separately. If the model still cannot fit that batch, inspect labels and gradients before increasing capacity.',
      },
    ],
  },
  {
    methods: [
      {
        name: 'BatchNorm',
        mechanism:
          'In a vision model, BatchNorm uses each channel’s mean and variance across images and spatial positions during training. Evaluation usually uses stored estimates.',
        cost: 'You maintain running statistics. Sharing them across devices during training adds communication.',
        failure:
          'If evaluation accuracy collapses, compare current channel statistics with stored ones. Verify the model mode and how batches were sampled.',
        lesson: 'Batch effects',
        route: 'case-batchnorm',
      },
      {
        name: 'LayerNorm',
        mechanism:
          'In a transformer, LayerNorm measures the features of one token at a time. Neighbors in the batch cannot change those statistics.',
        cost: 'Every prediction needs fresh statistics for each token. There is no running average to maintain.',
        failure:
          'An incorrect axis can mix positions or normalize the wrong features. Check tensor shapes and perturb a single token.',
        lesson: 'Normalization',
        route: 'visual-normalization',
      },
    ],
    scenarios: [
      {
        condition: 'Mixed images',
        call: 'Try BatchNorm in the CNN',
        why: 'A convolutional model trains on shuffled batches of 64 varied photos. Each channel has many observations for estimating its scale, and the camera setup is stable.',
        trial:
          'Score the same images in evaluation mode after training. Compare with a version trained using per-example normalization. Reconsider BatchNorm if stored statistics fail on a new camera.',
      },
      {
        condition: 'One sequence',
        call: 'Start with LayerNorm',
        why: 'A language model trains on one long document per device. Each token has many features, and its representation should stay independent of which other examples happen to fit in memory.',
        trial:
          'At the normalization layer, hold one token fixed and swap its batch neighbors. If its output changes, inspect which axes enter the mean and variance.',
      },
      {
        condition: 'Inconsistent scores',
        call: 'Check evaluation mode first',
        why: 'A deployed BatchNorm model scores one photo differently when a second photo joins the batch. Training statistics may still be active.',
        trial:
          'Freeze inputs, use evaluation mode and repeat alone and in a batch. If scores now agree, keep the layer. Otherwise inspect running-statistics settings and batch-dependent preprocessing.',
      },
    ],
  },
  {
    methods: [
      {
        name: 'CNN',
        mechanism:
          'A convolutional neural network slides shared filters across the image. Nearby pixels interact first, and deeper layers combine larger regions.',
        cost: 'At fixed depth and channel counts, doubling both image dimensions gives about four times as many filter positions.',
        failure:
          'Tiny marks may vanish after downsampling. Move a known mark by one pixel and inspect early feature maps before changing the model.',
        lesson: 'Convolution',
        route: 'convolution',
      },
      {
        name: 'Vision Transformer',
        mechanism:
          'A Vision Transformer turns patches into tokens. With position information and global attention, distant regions can exchange information in one layer.',
        cost: 'At fixed patch size, doubling both dimensions makes four times as many patch tokens and sixteen times as many patch pairs.',
        failure:
          'If small details disappear, try finer patches on a crop. Measure the extra attention cost before scaling to the whole image.',
        lesson: 'Vision Transformer',
        route: 'model-vit',
      },
    ],
    scenarios: [
      {
        condition: 'Local texture',
        call: 'Start with a compact CNN',
        why: 'You have 800 labeled fabric samples, no pretrained model and a repeated weave defect. A shared local filter gets many chances to learn the same pattern.',
        trial:
          'Hold out entire fabric rolls and compare defect recall under the device’s time limit. If local crops hide essential context, test a wider view or global attention.',
      },
      {
        condition: 'Distant cues',
        call: 'Try a pretrained Vision Transformer',
        why: 'Matching symbols in opposite corners decides whether a diagram is valid. You have a model pretrained on diagrams. Global attention can connect those distant patches directly.',
        trial:
          'Compare with a pretrained CNN on pairs that differ in just one corner. Track accuracy and latency. Keep the CNN if it matches the difficult pairs at lower cost.',
      },
      {
        condition: 'Huge images',
        call: 'Budget the patch pairs first',
        why: 'A 4,096 × 4,096 scan with 16-pixel patches gives 65,536 patch tokens. Full attention compares more than four billion patch pairs per head in one layer.',
        trial:
          'Compare tiled convolution with windowed attention at matched resolution. Include defects crossing tile edges. Add overlapping tiles if edge recall falls and remeasure runtime.',
      },
    ],
  },
  {
    methods: [
      {
        name: 'From scratch',
        mechanism:
          'Start with newly initialized weights and learn every feature from your own examples. This gives you control over the input representation.',
        cost: 'Learning basic patterns can take many examples and updates. A small model can still fit a strict deployment budget.',
        failure:
          'If training stalls, fit a tiny clean subset. Check preprocessing and gradient flow before collecting a larger dataset.',
        lesson: 'Neural networks',
        route: 'neural-networks',
      },
      {
        name: 'Fine-tuning',
        mechanism:
          'Start from learned weights. Fit a new output layer, then adapt some or all of the earlier layers to the new task.',
        cost: 'Reusing features can save training steps. Updating the whole model still needs gradients and optimizer state for all trainable weights.',
        failure:
          'Large updates can erase useful features. Compare against a frozen baseline and try a lower rate for earlier layers.',
        lesson: 'Adapter training',
        route: 'case-lora',
      },
    ],
    scenarios: [
      {
        condition: 'Similar photos',
        call: 'Build on the pretrained model',
        why: 'You have 400 labeled garden photos and a model trained to recognize plants. Its features may already separate leaves and flowers.',
        trial:
          'Train a new classifier on frozen features, then unfreeze the final block. Compare errors on unseen gardens. Keep the frozen version if adaptation adds cost without a reliable gain.',
      },
      {
        condition: 'Different signals',
        call: 'Train a small model from scratch',
        why: 'You have millions of labeled vibration traces. The only available checkpoint expects color photographs, so even the meaning of each input channel changes.',
        trial:
          'Train a compact one-dimensional model and compare with an adapted checkpoint under the same time budget. Reverse the choice if transfer wins consistently on unseen machines.',
      },
      {
        condition: 'Skills lost',
        call: 'Narrow the fine-tuning step',
        why: 'A document model learns the new form layout but starts failing on earlier formats you still support. Updating the entire network may have changed shared features too much.',
        trial:
          'Compare a frozen backbone, small adapters and full tuning with a lower rate. Track both old and new formats. Use the simplest update that meets both targets.',
      },
    ],
  },
  {
    methods: [
      {
        name: 'More capacity',
        mechanism:
          'Extra units or layers let the model represent more complicated rules. This can reduce errors when the current model cannot express the pattern.',
        cost: 'More weights and activations can raise memory use, training time and prediction latency.',
        failure:
          'If only training improves, undo the expansion and compare learning curves on a representative validation set.',
        lesson: 'Learn a boundary',
        route: 'project-6',
      },
      {
        name: 'More data',
        mechanism:
          'New independent examples show which patterns repeat and which were accidents. Examples from missing conditions can fill specific gaps.',
        cost: 'Collecting and checking labels takes time. With the same model, prediction cost per example stays fixed.',
        failure:
          'Near-duplicates add little variety and may cross splits. Group by source and measure errors on genuinely new examples.',
        lesson: 'Honest splits',
        route: 'honest-splits',
      },
    ],
    scenarios: [
      {
        condition: 'Both plateau',
        call: 'Test a little more capacity',
        why: 'Training and validation errors remain high and close together. Labels, inputs and gradient flow check out. A tiny clean batch fits, but the full pattern may be too complex.',
        trial:
          'Double one hidden width and give both models time to converge. If both errors improve within the latency budget, keep the change. If only training improves, investigate generalization.',
      },
      {
        condition: 'Wide gap',
        call: 'Prioritize fresh examples',
        why: 'Training error is 1% and validation error is 18% under matched conditions. Earlier trials improved steadily as the number of distinct training sites grew.',
        trial:
          'Hold evaluation sites fixed and train on increasing numbers of other sites. If the curve flattens, compare regularization and audit labels before funding another collection round.',
      },
      {
        condition: 'Only nights fail',
        call: 'Inspect the night shift',
        why: 'Daytime results are strong. The errors appear almost entirely after dark. Neither a wider model nor another thousand daytime photos directly addresses that difference.',
        trial:
          'Compare night labels and camera settings with daytime examples. Correct preprocessing mismatches first. If the gap persists, collect representative night images and hold out entire nights.',
      },
    ],
  },
]

const cases = comparisons.flatMap((pair) => pair.scenarios)

export default function DecisionGuides() {
  const [topic, chooseTopic] = useState(0)
  const [condition, chooseCondition] = useState(0)
  const pair = comparisons[topic]
  const current = topic * pair.scenarios.length + condition
  return (
    <div className="dgGuide">
      <div className="dgTopics" role="group" aria-label="Choose a comparison">
        {comparisons.map(({ methods: [a, b] }, i) => (
          <button
            key={a.name}
            type="button"
            aria-pressed={i === topic}
            onClick={() => {
              if (topic !== i) {
                chooseTopic(i)
                chooseCondition(0)
              }
            }}
          >
            {a.name} <span>vs</span> {b.name}
          </button>
        ))}
      </div>
      <section className="dgLab">
        <h2>Change the conditions</h2>
        <div className="dgCases" role="group" aria-label="Choose a scenario">
          {pair.scenarios.map(({ condition: label }, i) => (
            <button
              type="button"
              key={i}
              aria-pressed={condition === i}
              aria-label={label}
              onClick={() => chooseCondition(i)}
            >
              <SizedText options={comparisons.map((p) => p.scenarios[i].condition)} active={topic} />
            </button>
          ))}
        </div>
        <div className="dgVerdict" role="status" aria-atomic="true">
          <h3>
            <SizedText options={cases.map((c) => c.call)} active={current} />
          </h3>
          <p>
            <SizedText options={cases.map((c) => c.why)} active={current} />
          </p>
          <div className="dgTrial">
            <strong>
              <FlaskConical aria-hidden="true" size={17} /> How to test it
            </strong>
            <p>
              <SizedText options={cases.map((c) => c.trial)} active={current} />
            </p>
          </div>
        </div>
      </section>
      <h2>What you trade off</h2>
      <div className="dgMethods">
        {pair.methods.map((method, i) => (
          <section key={i}>
            <h3>{method.name}</h3>
            <p>{method.mechanism}</p>
            <dl>
              <dt>Cost</dt>
              <dd>{method.cost}</dd>
              <dt>What can go wrong</dt>
              <dd>{method.failure}</dd>
            </dl>
            <a href={'#' + method.route}>
              {method.lesson} <ArrowRight aria-hidden="true" size={16} />
            </a>
          </section>
        ))}
      </div>
    </div>
  )
}
