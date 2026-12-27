import assert from 'node:assert/strict'
import { test } from 'node:test'
import { fitCells } from './pixel-grid.ts'

test('common screens are whole square cells edge to edge', () => {
  for (const [across, down, dpr, expected] of [
    [1440, 900, 1, 10],
    [1920, 1080, 1, 10],
    [3440, 1440, 1, 10],
    [3840, 2160, 2, 20],
    [2400, 1350, 1.25, 15],
  ]) {
    const { row, col } = fitCells(across, down, dpr)
    assert.equal(row, expected)
    assert.equal(col, row, `${across}x${down}`)
    assert.equal(down % row, 0, `${across}x${down}`)
  }
})

test('the rounded size range keeps a five-pixel cell from shrinking to four', () => {
  assert.equal(fitCells(464, 844, 1).row, 5)
})

test('any other window gets whole columns that grow with it', () => {
  for (const dpr of [1, 1.5, 2, 3]) {
    let last = 0
    for (let across = 320 * dpr; across <= 2000 * dpr; across += 7) {
      const { row, col } = fitCells(across, 997, dpr)
      const columns = across / col
      assert.ok(Math.abs(columns - Math.round(columns)) < 1e-9)
      assert.ok(row >= last && col >= row, `${across} at ${dpr}`)
      last = row
    }
  }
})
