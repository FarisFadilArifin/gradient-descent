import type { Guide } from './guideSpec'

// These chapters teach directly on the photograph, using the native scanner
// and its two companion scenes in VisualLesson.
export type FilterWalk = Pick<Guide, 'intro' | 'recall'> & { renderer: 'monarch' }

export const filterWalks: Record<string, FilterWalk> = {
  convolution: {
    renderer: 'monarch',
    intro:
      'A camera trap photographs a butterfly. How can it find the edge of the wing, even when the insect lands in a different spot?',
    recall: [
      [
        'What happens on an evenly lit patch?',
        'The two sides cancel',
        'The output is very tall',
        'Equal brightness on both sides gives a difference of zero.',
      ],
      [
        'Does the filter need new weights when the wing moves?',
        'No, it slides across the image',
        'Yes, one set per pixel',
        'The same weights check each location. The response moves with the edge.',
      ],
    ],
  },
  'visual-dilation': {
    renderer: 'monarch',
    intro:
      'A wing has a narrow dark stripe. Can the same nine measurements compare the colors farther apart without paying for a larger filter?',
    recall: [
      [
        'With rate 3, how many pixels do we read?',
        '9',
        '49',
        'The samples span 7 × 7 pixels but still occupy just nine positions.',
      ],
      [
        'Does dilation 2 mean the window moves two pixels?',
        'No, stride controls movement',
        'Yes, dilation controls movement',
        'Gaps within the filter and movement between outputs are separate choices.',
      ],
    ],
  },
  'visual-depthwise': {
    renderer: 'monarch',
    intro:
      'Your phone needs to find the wing in every video frame. How could it reuse work when several filters need the same color edges?',
    recall: [
      [
        'What work can a second output reuse?',
        'The filtered map from each input channel',
        'The final mixed score alone',
        'Each output learns its own mixture of those same maps.',
      ],
      [
        'Which step looks at neighboring pixels?',
        'The depthwise filter',
        'The 1 × 1 mix',
        'Only the first step uses a spatial neighborhood.',
      ],
    ],
  },
}
