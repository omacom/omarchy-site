import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { REPLACED_THEMES, STOCK_THEMES } from './site-themes.ts'

const file = (path: string) => new URL(`../../${path}`, import.meta.url)

test('every stock theme has a preview, and a palette as light or dark as listed', () => {
  const css = readFileSync(file('src/styles.css'), 'utf8')
  for (const { id, light } of STOCK_THEMES) {
    assert.ok(existsSync(file(`assets/images/theme-previews/${id}.webp`)), id)
    const palette = css.split(`[data-theme='${id}'] {`)[1]?.split('}')[0]
    assert.ok(
      palette?.includes(`color-scheme: ${light ? 'light' : 'dark'};`),
      id,
    )
  }
})

test('a retired theme is gone and leads to one that ships', () => {
  const ids = STOCK_THEMES.map((theme) => theme.id)
  for (const [old, next] of Object.entries(REPLACED_THEMES)) {
    assert.ok(!ids.includes(old), old)
    assert.ok(ids.includes(next), next)
  }
})
