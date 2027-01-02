import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  contrast,
  faviconSvg,
  forTab,
  TAB_CONTRAST,
  TAB_GROUNDS,
} from './favicon.ts'

const TOKYO_NIGHT = ['#daecc6', '#bbdd97', '#9ece6a', '#678549', '#39482e']
const LATTE = ['#103887', '#1750bf', '#1e66f5', '#6491ec', '#a0b6e4']
const lightness = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  return (
    ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114
  )
}
const ordered = (bands: string[]) =>
  bands.every(
    (c, i) =>
      i === 0 ||
      Math.sign(lightness(c) - lightness(bands[i - 1])) ===
        Math.sign(lightness(bands.at(-1)!) - lightness(bands[0])),
  )

for (const [name, bands] of [
  ['Tokyo Night', TOKYO_NIGHT],
  ['Catppuccin Latte', LATTE],
] as const) {
  for (const [tab, ground] of Object.entries(TAB_GROUNDS)) {
    test(`${name} on a ${tab} tab: every band stands clear, in order`, () => {
      const toned = forTab([...bands], ground)
      const nearest = toned.reduce((a, c) =>
        contrast(c, ground) < contrast(a, ground) ? c : a,
      )
      assert.ok(
        contrast(nearest, ground) >= TAB_CONTRAST,
        `${nearest} on ${ground}`,
      )
      assert.ok(ordered(toned), toned.join(' '))
    })
  }
}

test('bands already clear of a tab are kept exactly', () => {
  const clear = ['#404040', '#505050', '#606060', '#707070', '#808080']
  assert.deepEqual(forTab(clear, TAB_GROUNDS.light), clear)
})

test('the favicon carries the dark tab bands only when they differ', () => {
  const svg = faviconSvg(TOKYO_NIGHT, 'M0 0h1200v1200H0z')
  assert.match(svg, /prefers-color-scheme:dark/)
  assert.equal(svg.match(/<stop /g)?.length, 10)
  assert.deepEqual(
    [...svg.matchAll(/offset="([\d.]+)%"/g)].map((m) =>
      Math.round((Number(m[1]) * 15) / 100),
    ),
    [0, 4, 4, 6, 6, 9, 9, 11, 11, 15],
  )
  const flat = ['#666666', '#666666', '#666666', '#666666', '#666666']
  assert.doesNotMatch(
    faviconSvg(flat, 'M0 0h1200v1200H0z'),
    /prefers-color-scheme/,
  )
})
