/**
 * The águila real of omarchy.mx. It crosses the hero, banks, lands on the
 * word and stays, looking about. When an effect takes the word apart it
 * leaves, circles, and lands again once there is a word to stand on.
 *
 * The hero's field draws it last on its own canvas, so it passes behind the
 * page's text and buttons and rests whenever the field does. Distances here
 * are in pixels of the art; `Perch.px` turns them into the canvas's.
 */

import type { PixelGrid } from './pixel-grid.ts'

/** The art: a bird, or a part of the standing bird, to a cell. The feet are
 *  at the same point of every cell, and the bird faces left. */
const SHEET = {
  src: '/images/aguila-real.png',
  columns: 11,
  width: 120,
  height: 112,
  footX: 54,
  footY: 90,
}
type Area = { left: number; top: number; width: number; height: number }
const WHOLE_CELL: Area = { left: 0, top: 0, width: 120, height: 112 }
/** All the standing bird's parts keep to this much of their cells. It is
 *  five of them laid over each other on every frame, so the rest, which is
 *  empty, is left out. */
const STANDING_AREA: Area = { left: 32, top: 41, width: 56, height: 60 }
/** Eight cells, from the top of the stroke. */
const FLAP = 0
const GLIDE = 8
const WINGS_OPEN = 9
const WINGS_HALF_OPEN = 10
/** Seven cells, from facing left, through facing the reader, to right. */
const TURN = 11
/** Four cells of braking, legs out. */
const FLARE = 18
const TAIL = 22
const LEGS = 23
const WING = 24
const WING_LIFTED = 25
const NECK = 26
/** Five heads, each a small turn from the one before: down at the word,
 *  ahead, half round, at the reader, over the shoulder. */
const HEADS = 27
const AHEAD = 1
const EYES_SHUT = 32

type Heading = 1 | -1
/** It lands flying left and stands facing left, as the flag's does. */
const HOMEWARD: Heading = -1
export type Box = { l: number; t: number; r: number; b: number }
export type Perch = {
  /** Where the feet go, on the canvas. */
  x: number
  y: number
  /** Canvas pixels to a pixel of the art, whole so the art stays sharp. */
  px: number
}

/** It stands on the flat top of the R: the word's middle letter, and on the
 *  flag's white stripe, where the flag has its eagle. */
export const PERCH_COLUMN = 43.6
export const PERCH_ROW = 1
/** Pixels of the art across a cell of the word, at full size. */
const ART_PIXELS_PER_CELL = 4
/** The standing bird, from its feet to its crown and to its bill. */
const TALL = 49
const WIDE = 24

/** The perch, and as large a bird as fits under whatever hangs over it. */
export function findPerch(word: PixelGrid, boxes: Box[]): Perch {
  const x = Math.round(word.x + PERCH_COLUMN * word.cw)
  const y = Math.round(word.y + PERCH_ROW * word.ch)
  const full = Math.ceil(word.cw / ART_PIXELS_PER_CELL)
  const overhead = boxes.filter(
    ({ l, t, r }) => t < y && l < x + WIDE * full && r > x - WIDE * full,
  )
  const ceiling = Math.max(0, ...overhead.map(({ b }) => b))
  // Give or take a pixel, since the feet are rounded to one.
  const fits = Math.floor((y - ceiling + 1) / TALL)
  return { x, y, px: Math.max(1, Math.min(full, fits)) }
}

const CRUISE_SPEED = 165
/** Slower round a turn and into a landing. */
const BANK_SPEED = 110
const LEAP_SPEED = 45
const LEAP_CLIMB = 70
/** How far over the perch it flies, riding up and down a little, and how far
 *  it drops through a turn. Low enough that its face stays clear of whatever
 *  hangs over the word. */
const CRUISE_HEIGHT = 9
const RIDE = 3
const TURN_DROP = 21
/** How far off the canvas is out of sight. */
const OUT_OF_SIGHT = 66
/** How far past the perch it turns to come back to it, and how far off it
 *  goes when it has to circle. */
const TURN_PAST = 85
const TURN_AWAY = 230
const TURN_TIME = 0.85
const LANDING_TIME = 1
const FLARE_TIME = 0.46
const BEAT_TIME = 0.42
const BEATS = 3
const GLIDE_TIME = 0.7

const between = (lo: number, hi: number) => lo + Math.random() * (hi - lo)
/** The share of a gap to close in `dt` seconds. */
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt)
const bezier = (t: number, a: number, b: number, c: number, d: number) =>
  (1 - t) ** 3 * a +
  3 * (1 - t) ** 2 * t * b +
  3 * (1 - t) * t ** 2 * c +
  t ** 3 * d

/** Wings in level flight: a few beats and a glide, always changing at the
 *  top of a stroke. It never starts a beat it can't finish in the `left`
 *  seconds before the wings are wanted for something else. */
function wingbeat() {
  let stroke = 0
  let beats = 0
  let gliding = 0
  return {
    /** Take up the beat this far through a stroke, 0 being its top. */
    from(at: number) {
      stroke = at
      beats = 0
      gliding = 0
    },
    cell(dt: number, left: number) {
      if (gliding > 0 || (stroke === 0 && left < BEAT_TIME)) {
        gliding -= dt
        return GLIDE
      }
      stroke += dt / BEAT_TIME
      if (stroke >= 1) {
        stroke = 0
        beats++
        if (beats % BEATS === 0) gliding = GLIDE_TIME
      }
      return FLAP + Math.floor(stroke * 8)
    },
  }
}

/** How a standing bird holds itself: a cell for each loose part, how far
 *  the tail has swung, and how full its chest is, 0 to 1. */
type Stance = { head: number; wing: number; tail: number; breath: number }

/** What a standing bird does: turns its head in quick steps and holds it
 *  still, blinks, breathes, and now and then resettles its wings. */
function fidget(): (dt: number) => Stance {
  let clock = 0
  let look = AHEAD
  let goal = AHEAD
  let turnAt = 0
  let lookAt = between(1.4, 2.2)
  let blinkAt = between(0.8, 2)
  let shrugAt = between(0.7, 1.1)
  return (dt) => {
    clock += dt
    if (clock > lookAt) {
      // Ahead about half the time.
      goal = Math.random() < 0.45 ? AHEAD : Math.floor(Math.random() * 5)
      lookAt = clock + between(1.6, 4.6)
    }
    if (look !== goal && clock > turnAt) {
      look += Math.sign(goal - look)
      turnAt = clock + 0.07
    }
    if (clock > blinkAt + 0.12) blinkAt = clock + between(2, 5.5)
    if (clock > shrugAt + 0.5) shrugAt = clock + between(9, 17)
    // Two quick lifts of the wing, the tail swinging under it.
    const shrug = clock > shrugAt ? Math.floor((clock - shrugAt) / 0.1) : -1
    return {
      head: look === AHEAD && clock > blinkAt ? EYES_SHUT : HEADS + look,
      wing: shrug === 0 || shrug === 2 ? WING_LIFTED : WING,
      tail: shrug === 1 || shrug === 3 ? 1 : 0,
      breath: 0.5 - 0.5 * Math.cos(clock * 1.7),
    }
  }
}

export type Eagle = {
  /** Tell it where the word and the things over it are now. */
  place: (word: PixelGrid, boxes: Box[]) => void
  /** Move it on to `time` and draw it. `whole` says the word is all there. */
  draw: (ctx: CanvasRenderingContext2D, time: number, whole: boolean) => void
}

type Mode = 'stand' | 'away' | 'cruise' | 'turn' | 'land' | 'leap'
type Scene = { dt: number; whole: boolean; perch: Perch }

/** Fetches the art. A `still` eagle has been on the word all along. */
export async function loadEagle(still: boolean): Promise<Eagle> {
  const sheet = new Image()
  sheet.src = SHEET.src
  await sheet.decode()

  let perch: Perch | null = null
  let last = 0
  let mode: Mode = still ? 'stand' : 'away'
  /** Seconds in this mode, and where the feet were when it began. */
  let age = still ? Infinity : 0
  let from = { x: 0, y: 0 }
  /** The feet on the canvas, and which way it is going how fast. */
  let x = 0
  let y = 0
  let heading: Heading = 1
  let speed = CRUISE_SPEED
  const wings = wingbeat()
  let fidgeting = fidget()

  const begin = (next: Mode) => {
    mode = next
    age = 0
    from = { x, y }
  }

  const paint = (
    ctx: CanvasRenderingContext2D,
    px: number,
    cell: number,
    right = 0,
    up = 0,
  ) => {
    const { columns, footX, footY } = SHEET
    const { left, top, width, height } =
      cell < TAIL ? WHOLE_CELL : STANDING_AREA
    ctx.save()
    ctx.imageSmoothingEnabled = false
    ctx.translate(Math.round(x), Math.round(y))
    ctx.scale(-heading, 1)
    ctx.drawImage(
      sheet,
      (cell % columns) * SHEET.width + left,
      Math.floor(cell / columns) * SHEET.height + top,
      width,
      height,
      (left + right - footX) * px,
      (top - footY) * px - Math.round(up * px),
      width * px,
      height * px,
    )
    ctx.restore()
  }

  /** On its feet: folding up from the landing, then its parts moving a
   *  little against each other. */
  const paintStanding = (
    ctx: CanvasRenderingContext2D,
    { dt, perch: { x: homeX, y: homeY, px } }: Scene,
  ) => {
    x = homeX
    y = homeY
    heading = HOMEWARD
    if (age < 0.2) {
      paint(ctx, px, age < 0.1 ? WINGS_OPEN : WINGS_HALF_OPEN)
      return
    }
    const { head, wing, tail, breath } = fidgeting(dt)
    // Its knees give as it comes down, and straighten.
    const sink = Math.max(0, 1 - (age - 0.2) / 0.3)
    paint(ctx, px, TAIL, tail)
    paint(ctx, px, LEGS)
    paint(ctx, px, sink > 0.5 ? WING_LIFTED : wing, 0, breath - 2 * sink)
    paint(ctx, px, NECK, 0, breath - 2 * sink)
    paint(ctx, px, head, 0, -2 * sink)
  }

  /** The ways of being in the air. Each moves the bird on and gives the cell
   *  to draw. */
  const flight: Record<Exclude<Mode, 'stand'>, (scene: Scene) => number> = {
    /** In from the left, to turn past the perch and come back to it. */
    away({ perch: { y: homeY, px } }) {
      heading = 1
      x = -OUT_OF_SIGHT * px
      y = homeY - CRUISE_HEIGHT * px
      begin('cruise')
      return GLIDE
    },

    cruise({ dt, perch: { x: homeX, y: homeY, px } }) {
      const room = TURN_PAST * px
      const turnAt =
        heading === HOMEWARD
          ? Math.max(room, homeX - TURN_AWAY * px)
          : homeX + room
      const ahead = Math.max(0, (turnAt - x) * heading) / px
      const wanted = ahead < 50 ? BANK_SPEED : CRUISE_SPEED
      const height = CRUISE_HEIGHT + RIDE * Math.sin(age * 2.4)
      speed += (wanted - speed) * ease(4, dt)
      x += heading * speed * px * dt
      y += (homeY - height * px - y) * ease(2, dt)
      if (ahead > 0) return wings.cell(dt, ahead / speed)
      begin('turn')
      return TURN
    },

    turn({ whole, perch: { px } }) {
      const t = age / TURN_TIME
      if (t < 1) {
        const wide = (BANK_SPEED * TURN_TIME * px) / Math.PI
        x = from.x + heading * wide * Math.sin(t * Math.PI)
        y = from.y + TURN_DROP * px * Math.sin(t * Math.PI)
        return TURN + Math.floor(t * 7)
      }
      x = from.x
      y = from.y
      heading = heading === 1 ? -1 : 1
      wings.from(0)
      begin(whole && heading === HOMEWARD ? 'land' : 'cruise')
      return GLIDE
    },

    land({ dt, whole, perch: { x: homeX, y: homeY, px } }) {
      const left = LANDING_TIME - age
      if (!whole) {
        begin('cruise')
        return GLIDE
      }
      if (left <= 0) {
        x = homeX
        y = homeY
        fidgeting = fidget()
        begin('stand')
        return WINGS_OPEN
      }
      // Level at first, then down onto the perch from behind and above.
      const t = age / LANDING_TIME
      const run = (BANK_SPEED * LANDING_TIME * px) / 3
      const back = 22 * px
      x = bezier(t, from.x, from.x - run, homeX + back, homeX)
      y = bezier(t, from.y, from.y, homeY - back, homeY)
      return left > FLARE_TIME
        ? wings.cell(dt, left - FLARE_TIME)
        : FLARE + Math.floor((1 - left / FLARE_TIME) * 4)
    },

    /** Wings open, a push, and off. */
    leap({ dt, perch: { px } }) {
      if (age < 0.08) return WINGS_HALF_OPEN
      if (age < 0.18) return WINGS_OPEN
      x += heading * speed * px * dt
      y -= LEAP_CLIMB * px * dt
      if (age < 0.3) return FLARE + 2
      if (age < 0.42) return FLARE + 3
      wings.from(0.3)
      begin('cruise')
      return FLAP + 2
    },
  }

  return {
    place(word, boxes) {
      perch = findPerch(word, boxes)
    },
    draw(ctx, time, whole) {
      const dt = Math.min(0.1, Math.max(0, (time - last) / 1000))
      last = time
      if (!perch) return
      age += dt
      if (mode === 'stand' && !whole) {
        speed = LEAP_SPEED
        begin('leap')
      }
      const scene = { dt, whole, perch }
      if (mode === 'stand') paintStanding(ctx, scene)
      else paint(ctx, perch.px, flight[mode](scene))
    },
  }
}
