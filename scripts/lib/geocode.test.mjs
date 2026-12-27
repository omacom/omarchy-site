import assert from 'node:assert/strict'
import { copyFile, mkdir, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { placeWords } from './geocode.mjs'

test('a meetup title keeps its place names whole', () => {
  const places = {
    'Omarchy Meetup Winston-Salem': ['Winston Salem'],
    'Omarchy Meetup - Porto': ['Porto'],
    'Omarchy: Kraków/Warsaw': ['Kraków', 'Warsaw'],
    'Omarchy 杭州 Meetup · DHH': ['杭州', 'DHH'],
    'Omarchy 서울 Night v4': ['서울'],
  }
  for (const [title, words] of Object.entries(places))
    assert.deepEqual(placeWords(title), words)
})

test('scheduled lookups are spaced out and only retry errors on the next run', async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), 'meetup-'))
  t.after(() => rm(root, { recursive: true, force: true }))
  await mkdir(path.join(root, 'src/data'), { recursive: true })
  await mkdir(path.join(root, 'scripts/lib'), { recursive: true })
  const file = path.join(root, 'scripts/lib/geocode.mjs')
  await copyFile(new URL('./geocode.mjs', import.meta.url), file)

  t.mock.timers.enable({ apis: ['Date', 'setTimeout'], now: 100_000 })
  const times = []
  t.mock.method(globalThis, 'fetch', async (url) => {
    times.push(Date.now())
    if (times.length === 3) return new Response(null, { status: 503 })
    return Response.json(
      new URL(url).searchParams.get('q') === 'Porto'
        ? [{ addresstype: 'city', name: 'Porto', lat: '41.15', lon: '-8.61' }]
        : [],
    )
  })
  const { geocodeTitle } = await import(file)
  assert.equal((await geocodeTitle('Porto')).city, 'Porto')
  const miss = geocodeTitle('Unknown')
  t.mock.timers.tick(16_000)
  assert.equal(await miss, null)
  const failure = geocodeTitle('Paris')
  t.mock.timers.tick(16_000)
  await assert.rejects(failure, /503/)
  assert.deepEqual(times, [100_000, 116_000, 132_000])

  const next = await import(file + '?next')
  assert.equal((await next.geocodeTitle('Porto')).city, 'Porto')
  assert.equal(await next.geocodeTitle('Unknown'), null)
  assert.equal(times.length, 3)
  await next.geocodeTitle('Paris')
  assert.equal(times.length, 4)
})
