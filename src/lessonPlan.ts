import type { GuidedPractice } from './guidedPractice'
import { foundationLessons } from './practiceFoundations'
import { networkLessons } from './practiceNetworks'
import { applicationLessons } from './practiceApplications'

const welcome: GuidedPractice = {
  intuition:
    'A model is a rule for making a guess. These models learned from 128 colored dots. The 60 dots you see are new. Which rule makes fewer mistakes?',
  question: 'Can a wrong guess get worse?',
  setup:
    'Imagine one of the new dots is blue. Both guesses say teal. Raise the confidence in teal and watch how much the wrong guess costs.',
  control: 'Confidence in teal (%)',
  range: [51, 99, 1, 55],
  stops: [
    [55, 'Slightly sure · 55%'],
    [99, 'Almost certain · 99%'],
  ],
  labels: ['Mistakes on this dot', 'Penalty for the guess'],
  values: (x) => [1, -Math.log(1 - x / 100)],
  explain: (x) => [
    x > 55 ? 'Still one mistake. The penalty has grown.' : 'One wrong guess.',
    'The model left only ' +
      (100 - x) +
      '% for the true color. The less likely blue seemed, the more the wrong guess costs. Training uses that penalty to improve the rule.',
  ],
  quiz: [
    'Two models both guess teal for a blue dot. Which mistake costs more?',
    ['Teal at 55%', 'Teal at 99%', 'They cost the same'],
    1,
    'Both get the color wrong. The 99% guess leaves only 1% for blue, so it gets the larger penalty.',
  ],
}
export const plan: Record<string, GuidedPractice> = {
  'first-lab': welcome,
  ...foundationLessons,
  ...networkLessons,
  ...applicationLessons,
}
export const visualChecks: Record<string, GuidedPractice['quiz']> = {
  dilation: [
    'A 3 × 3 filter spaces its samples two pixels apart. What changes?',
    ['It reads 25 pixels', 'It reads 9 pixels across a 5 × 5 area', 'It reads only the corners'],
    1,
    'Each row samples positions 1, 3 and 5. Three rows of three samples still use nine weights.',
  ],
  depthwise: [
    'The layer needs one more output. What can it reuse?',
    [
      'The filtered input maps',
      'The final output of a different channel unchanged',
      'Only the first pixel',
    ],
    0,
    'Each input was filtered once. Another output just needs a new way to mix those results.',
  ],
  normalization: [
    'Change a number in the top row. Why does the bottom row keep its LayerNorm score?',
    [
      'The score is always zero',
      'The model ignores the whole table',
      'Only the bottom row sets its own average and spread',
    ],
    2,
    'The four numbers in the bottom row are unchanged. A calculation down a column can still change.',
  ],
  maps: [
    'A spot is bright on one map and dark on another. What changed?',
    ['The original picture', 'The pattern the filter looks for', 'The size of the object'],
    1,
    'The input is fixed. Different filters respond to different patterns at the same location.',
  ],
  squeeze: [
    'The vertical stripe brightens. Can the horizontal output change too?',
    [
      'Yes, both gates read the map summaries',
      'No, only the vertical pixels change',
      'Only if the picture gets wider',
    ],
    0,
    'The horizontal input stays fixed but its multiplier can change because both gates use information from the whole set.',
  ],
  'unet-path': [
    'Why does a higher cutoff shrink this mask?',
    ['The image gets smaller', 'The target is redrawn', 'Fewer pixels have enough evidence to pass'],
    2,
    'A stricter rule removes some false alarms. It can also drop uncertain pixels that really belonged to the part.',
  ],
  'attention-maps': [
    'Which gate can dim one corner more than the rest of the same map?',
    ['The location gate', 'One shared weight for that map', 'Both always dim every pixel equally'],
    0,
    'A channel weight applies to the entire map. A location weight can change from pixel to pixel.',
  ],
}
