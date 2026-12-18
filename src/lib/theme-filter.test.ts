import assert from 'node:assert/strict'
import { test } from 'node:test'
import { authorOf, compareThemes, fold, matchesTheme } from './theme-filter.ts'

test('fold strips diacritics and lowercases text', () => {
  assert.equal(fold('Crème Brûlée'), 'creme brulee')
  assert.equal(fold('El jardín de las delicias'), 'el jardin de las delicias')
  assert.equal(fold('TOKYO NIGHT'), 'tokyo night')
})

test('authorOf extracts the repository owner from a GitHub URL', () => {
  assert.equal(authorOf('https://github.com/ninnix/omarchy-theme'), 'ninnix')
  assert.equal(
    authorOf('https://github.com/lookiyam-94/nothing-theme'),
    'lookiyam-94',
  )
  assert.equal(authorOf('https://github.com/'), '')
  assert.equal(authorOf('not a url'), '')
})

test('compareThemes sorts alphabetically with natural numeric ordering', () => {
  const input = [
    { name: 'Theme 10' },
    { name: 'Aurora' },
    { name: 'Theme 2' },
    { name: "All Hallow's Eve" },
    { name: 'Nothing' },
    { name: 'nothing' },
  ]
  const sorted = [...input].sort(compareThemes).map((t) => t.name)
  assert.deepEqual(sorted, [
    "All Hallow's Eve",
    'Aurora',
    'Nothing',
    'nothing',
    'Theme 2',
    'Theme 10',
  ])
})

test('matchesTheme matches space-separated terms across name and author', () => {
  const creme = fold('Crème Brûlée ninnix')
  const jardin = fold('El jardín de las delicias lookiyam-94')

  assert.equal(matchesTheme(creme, ''), true)
  assert.equal(matchesTheme(creme, '   '), true)
  assert.equal(matchesTheme(creme, 'creme'), true)
  assert.equal(matchesTheme(creme, 'CREME ninnix'), true)
  assert.equal(matchesTheme(creme, 'creme lookiyam'), false)
  assert.equal(matchesTheme(jardin, 'jardin delicias'), true)
  assert.equal(matchesTheme(jardin, 'jardin lookiyam'), true)
})
