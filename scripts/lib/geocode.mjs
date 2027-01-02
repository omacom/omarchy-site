/**
 * Where a meetup is, from its title alone, for the ones whose address the
 * calendar keeps for its guests. The title nearly always names the city
 * ("Omarchy Meetup São Paulo", "Omarchy TOKYO Night"), so the words that
 * are not a place are dropped and what is left is asked of OpenStreetMap.
 * Only an answer that is a place, a city, a town, a region or a country,
 * is taken; a shop that happens to be called Meet is not. The answer is
 * marked approximate: it is the city, not the venue.
 */
import { existsSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'

const NOISE =
  /omarch\w*|\bmeet ?ups?\b|\bmeet\b|\bnight\b|\bhack\b|\blinux\b|\bcommunity\b|\bedition\b|\bevent\b|\bv\d[\d.]*\b|#\d+|\b\d{3}\b|[\p{Emoji_Presentation}\p{Extended_Pictographic}]/giu

const PLACE_TYPES = new Set([
  'city',
  'town',
  'village',
  'municipality',
  'state',
  'province',
  'region',
  'county',
  'country',
  'administrative',
  'suburb',
  'city_district',
  'island',
])

/** The parts of a title that could be a place, one per segment of it,
 *  the segments being what colons, dashes, dots and slashes set apart. A
 *  hyphen inside a name (Winston-Salem) doesn't, and two characters are
 *  enough for a name like 北京 or 서울. */
export function placeWords(title) {
  return title
    .replace(NOISE, ' ')
    .split(/[:\/|–·]|\s-|-\s/)
    .map((part) =>
      part
        .replace(/[^\p{L}\p{N} ]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter((part) => /\P{ASCII}{2}|.{3}/u.test(part))
}

const PLACES = new URL('../../src/data/meetup-places.json', import.meta.url)
const places = existsSync(PLACES)
  ? JSON.parse(await readFile(PLACES, 'utf8'))
  : {}
let lastAsk = 0

// Keep misses too. The scheduled job gets four requests per minute.
// https://operations.osmfoundation.org/policies/nominatim/
export async function geocodeTitle(title) {
  for (const query of placeWords(title)) {
    if (!Object.hasOwn(places, query)) {
      places[query] = await ask(query)
      await writeFile(PLACES, JSON.stringify(places, null, 2) + '\n')
    }
    if (places[query]) return places[query]
  }
  return null
}

async function ask(query) {
  const wait = lastAsk + 16_000 - Date.now()
  if (wait > 0) await new Promise((r) => setTimeout(r, wait))
  lastAsk = Date.now()
  const url =
    'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&addressdetails=1&q=' +
    encodeURIComponent(query)
  const res = await fetch(url, {
    signal: AbortSignal.timeout(10_000),
    headers: {
      'User-Agent':
        'omarchy-site meetups map (https://github.com/omacom/omarchy-site)',
    },
  })
  if (!res.ok) throw new Error(`Nominatim → ${res.status}`)
  const [hit] = await res.json()
  // A place by its type, or a boundary: a country's record can come back
  // as a historic boundary rather than a place.
  if (!hit) return null
  if (!PLACE_TYPES.has(hit.addresstype) && hit.category !== 'boundary')
    return null
  const address = hit.address ?? {}
  const city =
    address.city ??
    address.town ??
    address.village ??
    address.municipality ??
    null
  return {
    lat: Number(hit.lat),
    lon: Number(hit.lon),
    city: ['city', 'town', 'village', 'municipality'].includes(hit.addresstype)
      ? (city ?? hit.name ?? null)
      : city,
    country: (address.country_code ?? '').toUpperCase() || null,
  }
}
