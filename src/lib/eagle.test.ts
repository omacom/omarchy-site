import assert from 'node:assert/strict'
import { test } from 'node:test'
import { WORDMARK_ROWS } from '../data/wordmark-bitmap.ts'
import { findPerch, PERCH_COLUMN, PERCH_ROW } from './eagle.ts'
import { NATIONAL_THEMES } from './national-themes.ts'

test('the eagle stands on a flat top in the flag’s white stripe', () => {
  const { word } = NATIONAL_THEMES.find((theme) => theme.id === 'mexico')!
  assert.ok('stripes' in word)
  const colours = word.stripes.flatMap(([colour, columns]) =>
    Array<string>(columns).fill(colour),
  )
  const from = Math.floor(PERCH_COLUMN - 1.9)
  for (let c = from; c <= Math.floor(PERCH_COLUMN + 1.9); c++) {
    assert.equal(colours[c], 'white', `column ${c}`)
    assert.equal(WORDMARK_ROWS[PERCH_ROW][c], '1', `column ${c}`)
    assert.equal(WORDMARK_ROWS[PERCH_ROW - 1][c], '0', `above column ${c}`)
  }
})

test('the eagle is as large as fits under the announcement and the bar', () => {
  /** A desktop's word, 284px down, with `gap` from the announcement. */
  const sizeUnder = (gap: number | null, wordTop = 284) =>
    findPerch({ x: 272, y: wordTop, cw: 11.06, ch: 10.84 }, [
      { l: 0, t: 0, r: 1440, b: 56 },
      ...(gap === null
        ? []
        : [{ l: 400, t: wordTop - gap - 32, r: 1040, b: wordTop - gap }]),
      // The copy under the word is no ceiling.
      { l: 384, t: 544, r: 1056, b: 616 },
    ]).px
  assert.equal(sizeUnder(152), 3)
  assert.equal(sizeUnder(null), 3)
  assert.equal(sizeUnder(88), 2)
  assert.equal(sizeUnder(null, 150), 2)
  assert.equal(sizeUnder(20), 1)
})
