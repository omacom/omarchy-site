#!/usr/bin/env node
// Project the land and meetup pins for npm run port and npm run refresh-data.
import { readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { geoEqualEarth, geoPath } from 'd3-geo'
import { merge } from 'topojson-client'

const require = createRequire(import.meta.url)
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const DATA = path.join(ROOT, 'src/data')

/** The drawing's size, in its own units. */
const WIDTH = 1000

const atlas = require('world-atlas/countries-110m.json')
const meetups = JSON.parse(
  await readFile(path.join(DATA, 'meetups.json'), 'utf8'),
)

// Leave out Antarctica, keeping even the countries without a numeric code.
const land = merge(
  atlas,
  atlas.objects.countries.geometries.filter((g) => g.id !== '010'),
)

const projection = geoEqualEarth().fitWidth(WIDTH, land)
const [[, top], [, bottom]] = geoPath(projection).bounds(land)
const HEIGHT = Math.ceil(bottom - top)
projection.translate([
  projection.translate()[0],
  projection.translate()[1] - top,
])

// Start each ring at an absolute point, then store short relative steps.
// Subtract in integer tenths so rounding errors never accumulate.
let outline = ''
let x, y
geoPath(projection, {
  moveTo(a, b) {
    x = Math.round(a * 10)
    y = Math.round(b * 10)
    outline += `M${x / 10},${y / 10}`
  },
  lineTo(a, b) {
    const nextX = Math.round(a * 10)
    const nextY = Math.round(b * 10)
    outline += `l${(nextX - x) / 10},${(nextY - y) / 10}`
    x = nextX
    y = nextY
  },
  closePath() {
    outline += 'z'
  },
})(land)

const pins = []
for (const event of meetups.events) {
  if (!event.geo) continue
  const at = projection([event.geo.lon, event.geo.lat])
  if (!at) continue
  pins.push({
    id: event.id,
    x: Math.round(at[0] * 10) / 10,
    y: Math.round(at[1] * 10) / 10,
  })
}

await writeFile(
  path.join(DATA, 'meetup-map.json'),
  JSON.stringify({ width: WIDTH, height: HEIGHT, outline, pins }),
)
console.log(`meetup-map.json: ${pins.length} pins, ${WIDTH}x${HEIGHT}`)
