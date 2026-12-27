import assert from 'node:assert/strict'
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
