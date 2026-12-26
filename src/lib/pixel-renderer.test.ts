import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createPixelRenderer } from './pixel-renderer.ts'

const cols = 7
const rows = 6

class Raster {
  fillStyle: CanvasRenderingContext2D['fillStyle'] = '0'
  pixels = new Uint8Array(cols * rows)
  fills = 0
  path: number[][] = []

  fillRect(x: number, y: number, width: number, height: number) {
    this.fills++
    this.paint(x, y, width, height)
  }

  beginPath() {
    this.path = []
  }

  rect(x: number, y: number, width: number, height: number) {
    this.path.push([x, y, width, height])
  }

  fill() {
    this.fills++
    for (const rect of this.path)
      this.paint(...(rect as [number, number, number, number]))
  }

  paint(x: number, y: number, width: number, height: number) {
    for (let row = y; row < y + height; row++)
      for (let col = x; col < x + width; col++)
        this.pixels[row * cols + col] = Number(this.fillStyle)
  }
}

function setup() {
  const ctx = new Raster()
  const renderer = createPixelRenderer(ctx)
  renderer.setPalette(['0', '1', '2'])
  renderer.setGrid(cols, rows)
  return { ctx, renderer }
}

test('unchanged cells issue no drawing calls; changes batch by ink', () => {
  const { ctx, renderer } = setup()
  renderer.begin()
  for (const index of [8, 9, 10]) renderer.cell(index, 1)
  renderer.flush()
  assert.equal(ctx.fills, 2) // Background and one ink batch.
  const pixels = ctx.pixels.slice()
  renderer.begin()
  for (const index of [8, 9, 10]) renderer.cell(index, 1)
  renderer.flush()
  assert.equal(ctx.fills, 2)
  assert.deepEqual(ctx.pixels, pixels)
  renderer.begin()
  renderer.cell(8, 0)
  renderer.flush()
  assert.equal(ctx.fills, 3)
  assert.notDeepEqual(ctx.pixels, pixels)
})

test('palette and geometry changes invalidate retained cells', () => {
  const { ctx, renderer } = setup()
  renderer.begin()
  renderer.cell(8, 1)
  renderer.flush()
  const before = ctx.pixels.slice()
  renderer.setPalette(['3', '4', '5'])
  renderer.begin()
  renderer.cell(8, 1)
  renderer.flush()
  assert.ok(ctx.pixels.includes(4))
  assert.ok(!ctx.pixels.includes(1))
  assert.notDeepEqual(ctx.pixels, before)
  renderer.setGrid(rows, cols)
  renderer.begin()
  renderer.cell(8, 1)
  renderer.flush()
  assert.deepEqual(ctx.path, [[2, 1, 1, 1]])
})

test('sampled patches refresh only when their pixels change, including clears', () => {
  const { renderer } = setup()
  renderer.begin()
  renderer.flush()
  assert.equal(renderer.hasDamage(1, 0, 2, 2), true)
  assert.equal(renderer.hasDamage(-5, -5, 1, 1), false)

  renderer.begin()
  renderer.cell(8, 1)
  renderer.flush()
  assert.equal(renderer.hasDamage(1, 0, 2, 2), true)
  assert.equal(renderer.hasDamage(1.9, 1.9, 0.2, 0.2), true)
  assert.equal(renderer.hasDamage(-1, -1, 2.1, 2.1), true)
  assert.equal(renderer.hasDamage(2, 0, 1, 2), false)
  assert.equal(renderer.hasDamage(0, 0, 2, 1), false)

  renderer.begin()
  renderer.cell(8, 1)
  renderer.flush()
  assert.equal(renderer.hasDamage(1, 0, 2, 2), false)

  renderer.begin()
  renderer.cell(8, 0)
  renderer.flush()
  assert.equal(renderer.hasDamage(1, 0, 2, 2), true)

  renderer.setPalette(['3', '4', '5'])
  renderer.begin()
  renderer.flush()
  assert.equal(renderer.hasDamage(5, 4, 2, 2), true)
  assert.equal(renderer.hasDamage(5, 4, 0, 2), false)
})

test('full repaint removes partial-cell effect trails and repaints retained ink', () => {
  const { ctx, renderer } = setup()
  renderer.begin()
  renderer.cell(8, 1)
  renderer.flush()
  const resting = ctx.pixels.slice()
  ctx.fillStyle = '9'
  ctx.fillRect(2, 1, 5, 3)
  renderer.begin(true)
  renderer.cell(8, 1)
  renderer.flush()
  assert.deepEqual(ctx.pixels, resting)
})

test('incremental frames match a full one-pixel-per-cell repaint', () => {
  const { ctx, renderer } = setup()
  const expected = new Uint8Array(cols * rows)
  let seed = 123
  for (let frame = 0; frame < 100; frame++) {
    renderer.begin()
    for (let index = 0; index < expected.length; index++) {
      seed = (seed * 1664525 + 1013904223) >>> 0
      expected[index] = seed % 3
      renderer.cell(index, expected[index])
    }
    renderer.flush()
    assert.deepEqual(ctx.pixels, expected, `frame ${frame}`)
  }
})
