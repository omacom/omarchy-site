import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { test } from 'node:test'

test('an incomplete catalog or explorer stops the refresh before any write', () => {
  for (const [input, expected, missing = 'nodes'] of [
    ['[]', /plugins: received 0,/],
    ['[{ id: "p", name: "P" }, { id: "q" }]', /plugins: received 1,/],
    ['plugins', /featured thumbnails: received 0,/],
    ...['nodes', 'edges', 'clusters'].map((key) => [
      'plugins.map(p => ({...p, previewThumbnail: "x.webp"}))',
      new RegExp(`explorer ${key}: received 0,`),
      key,
    ]),
  ]) {
    const script = `
      import { readFileSync } from 'node:fs'
      const { plugins } = JSON.parse(readFileSync('src/data/plugins.json'))
      globalThis.fetch = async url => {
        if (url.endsWith('/catalog.json')) return Response.json({ plugins: ${input} })
        const explorer = JSON.parse(readFileSync('public/data/explorer.json'))
        explorer['${missing}'] = []
        return Response.json(explorer)
      }
      // Like the optional feeds, catch the error so only the refresh can fail the job.
      await import('./scripts/refresh-data.mjs').catch(error => console.error(error.message))
    `
    const run = spawnSync(
      process.execPath,
      [
        '--permission',
        '--allow-fs-read=*',
        '--input-type=module',
        '-e',
        script,
      ],
      { cwd: new URL('../../', import.meta.url), encoding: 'utf8' },
    )
    assert.equal(run.status, 1)
    assert.match(run.stderr, expected)
  }
})
