import rows from './monarchSamples.json' with { type: 'json' }

// RGB readings of public/monarch.png from ConvolutionScan's 60 × 40 input
// canvas. Reuse the exact samples at every patch size, including offline.
export const monarch = rows.join('').match(/.{6}/g)!
