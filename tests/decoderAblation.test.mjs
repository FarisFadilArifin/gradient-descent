import assert from 'node:assert/strict'
import test from 'node:test'
import { decoderAblation } from '../src/decoderAblation.ts'
import { language } from '../src/math.ts'

test('control exactly reproduces the chapter decoder for both prompts', () => {
  for (const cold of [false, true]) {
    const reference = language(cold, 1, true, 1, 5)
    const control = decoderAblation(cold, true, true)
    assert.deepEqual(control.joined, reference.joined)
    assert.deepEqual(control.logits, reference.logits)
    assert.deepEqual(control.predictions, reference.predictions)
    assert.equal(control.changePoints, 0)
    assert.equal(control.winner, cold ? 1 : 0)
  }
})

test('zeroing a single head preserves the winning token but changes its probability', () => {
  for (const cold of [false, true]) {
    const control = decoderAblation(cold, true, true)
    const noSetting = decoderAblation(cold, false, true)
    const noTemperature = decoderAblation(cold, true, false)
    assert.deepEqual(noSetting.joined, [0, 0, ...control.joined.slice(2)])
    assert.deepEqual(noTemperature.joined, [...control.joined.slice(0, 2), 0, 0])
    assert.equal(noSetting.winner, control.winner)
    assert.equal(noTemperature.winner, control.winner)
    assert.equal(noSetting.changePoints.toFixed(1), '-2.6')
    assert.equal(noTemperature.changePoints.toFixed(1), '-24.5')
  }
})

test('removing both heads leaves a residual prediction and raises P(tired) with its logit fixed', () => {
  for (const cold of [false, true]) {
    const neither = decoderAblation(cold, false, false)
    assert.deepEqual(neither.joined, [0, 0, 0, 0])
    assert.deepEqual(neither.logits, [0.96, 0.96, 1])
    assert.equal(neither.winner, 2)
    assert.equal(neither.logits[2], neither.intact.logits[2])
    assert.ok(neither.predictions[2] > neither.intact.predictions[2])
  }
})

test('fire and snowstorm mirror each other under all interventions', () => {
  for (const settingOn of [true, false]) {
    for (const temperatureOn of [true, false]) {
      const fire = decoderAblation(false, settingOn, temperatureOn)
      const snow = decoderAblation(true, settingOn, temperatureOn)
      for (const key of ['logits', 'predictions']) {
        const [warm, cold, tired] = fire[key]
        assert.deepEqual(snow[key], [cold, warm, tired])
      }
    }
  }
})
