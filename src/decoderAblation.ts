import { finishDecoder, language } from './math.ts'

// Measured from decoderTraining in decoderCode.ts, Python 3.11, PyTorch 2.9.1 CPU.
// Each seed contains intact, head 0 off, head 1 off. The last entry is the count
// of correct top-1 predictions over all nine words, independent of the two margins.
type Run = [fire: number, snowstorm: number, correct: number]
export const decoderRuns: Record<number, [Run, Run, Run]> = {
  7: [
    [7.3881, 7.4692, 2],
    [4.5471, -4.5383, 1],
    [7.0449, 8.7641, 2],
  ],
  8: [
    [6.7295, 7.026, 2],
    [6.6097, 1.0231, 2],
    [5.6648, 0.3049, 2],
  ],
  9: [
    [6.6534, 6.6301, 2],
    [6.633, 6.3682, 2],
    [-0.5452, 1.0294, 1],
  ],
  10: [
    [7.1074, 6.6735, 2],
    [7.133, 6.6338, 2],
    [2.9066, -2.6235, 1],
  ],
  11: [
    [7.0165, 6.6615, 2],
    [7.114, 6.3049, 2],
    [3.1799, -2.9568, 1],
  ],
}

// Gate each head's two output coordinates before the residual addition at "felt".
// The attention distributions, query vector and readout stay fixed across trials.
export function decoderAblation(cold: boolean, settingOn: boolean, temperatureOn: boolean) {
  const intact = language(cold, 1, true, 1, 5)
  const joined = intact.joined.map((value, i) => ((i < 2 ? settingOn : temperatureOn) ? value : 0))
  const { logits, predictions } = finishDecoder(joined, intact.vectors[5])
  const target = cold ? 1 : 0
  return {
    intact,
    joined,
    logits,
    predictions,
    target,
    winner: predictions.indexOf(Math.max(...predictions)),
    changePoints: 100 * (predictions[target] - intact.predictions[target]),
  }
}
