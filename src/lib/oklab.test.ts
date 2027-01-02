import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mixOklab, oklabToRgb, rgbToOklab } from './oklab.ts'

test('OKLab round-trips sRGB bytes', () => {
  for (const rgb of [
    [0, 0, 0],
    [255, 255, 255],
    [158, 206, 106],
    [30, 102, 245],
  ] as const)
    assert.deepEqual(oklabToRgb(rgbToOklab(rgb)), [...rgb])
})

test('mixOklab keeps its ends and lands midway in lightness', () => {
  const a = [218, 236, 198] as const
  const b = [57, 72, 46] as const
  assert.deepEqual(mixOklab(a, b, 0), [...a])
  assert.deepEqual(mixOklab(a, b, 1), [...b])
  const mid = rgbToOklab(mixOklab(a, b, 0.5))[0]
  const want = (rgbToOklab(a)[0] + rgbToOklab(b)[0]) / 2
  assert.ok(Math.abs(mid - want) < 0.005)
})
