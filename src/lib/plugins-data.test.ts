import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

// The type check doesn't look inside this file (src/data/plugins.d.json.ts).
test('the plugin list has the shape its readers expect', () => {
  const data = JSON.parse(
    readFileSync(new URL('../data/plugins.json', import.meta.url), 'utf8'),
  )
  assert.ok(Array.isArray(data.plugins) && data.plugins.length > 0)
  assert.ok(
    data.plugins.every((p: { id?: unknown }) => typeof p.id === 'string'),
  )
  assert.ok(Number.isFinite(Date.parse(data.generatedAt)))
})
