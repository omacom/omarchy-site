import assert from 'node:assert/strict'
import { test } from 'node:test'
import { boxAround, fitOnMap, pinPaintOrder, wholeMap } from './meetup-map.ts'

const W = 1000
const H = 440

test('a city in the corner stays on the map', () => {
  assert.deepEqual(boxAround([{ x: 0, y: 0 }], W, H), {
    x: 0,
    y: 0,
    width: 250,
    height: 110,
  })
})

test('a city in the opposite corner stays on the map', () => {
  assert.deepEqual(boxAround([{ x: W, y: H }], W, H), {
    x: 750,
    y: 330,
    width: 250,
    height: 110,
  })
})

test('no cities shows the whole map', () => {
  assert.deepEqual(boxAround([], W, H), wholeMap(W, H))
})

test('a frame already on the map is not moved', () => {
  const box = { x: 100, y: 40, width: 200, height: 88 }
  assert.deepEqual(fitOnMap(box, W, H), box)
})

test('a frame larger than the map shows everything', () => {
  assert.deepEqual(
    fitOnMap({ x: -10, y: -10, width: W + 20, height: 100 }, W, H),
    wholeMap(W, H),
  )
})

test('upcoming pins paint above past ones, and a lit pin above a dim one', () => {
  const pins = [
    { id: 'past-lit', past: true, shown: true },
    { id: 'next-dim', past: false, shown: false },
    { id: 'next-lit', past: false, shown: true },
    { id: 'past-dim', past: true, shown: false },
  ]
  const order = pins.sort(pinPaintOrder).map((pin) => pin.id)
  assert.deepEqual(order, ['past-dim', 'past-lit', 'next-dim', 'next-lit'])
})

test('a pin with no coordinates leaves the whole map up', () => {
  assert.deepEqual(
    boxAround(
      [
        { x: Number.NaN, y: 10 },
        { x: 4, y: Number.POSITIVE_INFINITY },
      ],
      W,
      H,
    ),
    wholeMap(W, H),
  )
  const mixed = boxAround(
    [
      { x: Number.NaN, y: 0 },
      { x: 0, y: 0 },
    ],
    W,
    H,
  )
  assert.ok(mixed.width < W, 'a real city beside a missing one still gets a frame')
})

test('a zero-size map is not divided into a frame', () => {
  assert.deepEqual(boxAround([{ x: 1, y: 1 }], 0, 0), wholeMap(0, 0))
})

test('two pins in the same state keep their order', () => {
  const pins = [
    { id: 'first', past: false, shown: true },
    { id: 'second', past: false, shown: true },
  ]
  assert.equal(pinPaintOrder(pins[0], pins[1]), 0)
  const order = pins.sort(pinPaintOrder).map((pin) => pin.id)
  assert.deepEqual(order, ['first', 'second'])
})
