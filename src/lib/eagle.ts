/**
 * The águila real of omarchy.mx, and the legend it comes from. Once the word
 * is there its R sprouts into a nopal, and a rattlesnake winds up it. The eagle
 * crosses the hero, banks, comes down on the snake, eats it, and stays,
 * looking about. When an effect takes the word apart it leaves, and comes back
 * for another once there is a word again.
 *
 * The hero's field draws it last on its own canvas, so it passes behind the
 * page's text and buttons and rests whenever the field does. Distances here
 * are in pixels of the art; `Perch.px` turns them into the canvas's.
 */

import { WORDMARK_ROWS } from '../data/wordmark-bitmap.ts'
import type { PixelGrid } from './pixel-grid.ts'
import { lerp, rattlesnake } from './rattlesnake.ts'
import type { Point, Rattlesnake } from './rattlesnake.ts'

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
const STANDING_AREA: Area = { left: 32, top: 39, width: 56, height: 62 }
/** Its toes, to lay over what it holds down. */
const TOES_AREA: Area = { left: 42, top: 85, width: 22, height: 5 }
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
/** Eating: leaning in, bill at its feet, and the head thrown back. */
const LEANING = 33
const TEARING = 34
const SWALLOWING = 35
/** The R as a prickly pear, four pixels to a cell of the word. */
const NOPAL = { cell: 36, left: 36, top: -1, columns: 15, rows: 21, scale: 4 }
/** The columns of the word it takes the place of. */
export const R = { from: 38, to: 48 }

/** The snake's way up it, in cells of the word: up the leg, round the bowl,
 *  and onto the top. */
const TRAIL = [
  [46.5, 19.5],
  [47, 17],
  [45.7, 14.5],
  [43.6, 12.6],
  [44.1, 10],
  [46.3, 8.2],
  [47.4, 5.8],
  [47.3, 3],
  [45.6, 0.9],
]
/** There it lies where the eagle's feet will be, its head raised beyond them.
 *  In pixels of the art from the feet, so the eagle takes it by the same place
 *  whatever their size. */
const RAISED = [
  [0, -2],
  [-8, -1],
  [-13, -2],
  [-15.5, -7.5],
  [-17.5, -12.5],
  [-23.5, -13.5],
]

/** A place on the bird, in pixels from its feet: back from its bill, down. */
type Spot = readonly [back: number, down: number]
const TALONS: Spot = [-1, -2]

type Pose = 'look' | 'lean' | 'tear' | 'lift' | 'hold' | 'swallow'
/** Where the bill closes, in the poses that have the snake in it. */
const BILL: Partial<Record<Pose, Spot>> = {
  tear: [-20, -3],
  lift: [-27, -30],
  hold: [-18, -41],
  swallow: [-17, -46],
}

/** `eaten` is the share of the snake that is down by the end of it. */
type Course = { pose: Pose; time: number; eaten: number }
const GULPS = 6
/** The meal, from when its wings are folded: it eyes the snake, takes it by
 *  the neck, stands with it in its bill as on the flag, and swallows. */
const MEAL: Course[] = [
  { pose: 'look', time: 1.3, eaten: 0 },
  { pose: 'lean', time: 0.09, eaten: 0 },
  { pose: 'tear', time: 0.4, eaten: 0 },
  { pose: 'lift', time: 0.1, eaten: 0 },
  { pose: 'hold', time: 2.6, eaten: 0 },
]
for (let gulp = 1; gulp <= GULPS; gulp++) {
  const eaten = gulp / GULPS
  MEAL.push({ pose: 'swallow', time: 0.45, eaten })
  MEAL.push({ pose: 'hold', time: 0.75, eaten })
}
/** Seconds the R takes to turn into a nopal, from the roots up. */
const SPROUT_TIME = 0.8
/** How long the word has to have been there before the eagle makes for it, so
 *  that it finds the snake at the top. */
const HEAD_START = 0.4
/** Seconds of wriggling that leave the snake well posed for a still page. */
const POSED = 6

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
/** How far past the perch it turns to come back to it. */
const TURN_PAST = 85
const TURN_TIME = 0.85
const LANDING_TIME = 1
const FLARE_TIME = 0.46
const BEAT_TIME = 0.42
const BEATS = 3
const GLIDE_TIME = 0.7

/** The trail on the canvas, its corners rounded and its points a pixel of the
 *  art apart. */
export function trailOver(word: PixelGrid, { x, y, px }: Perch): Point[] {
  let line = [
    ...TRAIL.map(([col, row]) => ({
      x: (word.x + col * word.cw) / px,
      y: (word.y + row * word.ch) / px,
    })),
    ...RAISED.map(([right, down]) => ({ x: x / px + right, y: y / px + down })),
  ]
  for (let pass = 0; pass < 3; pass++) {
    const corners = line
    const cut = corners
      .slice(1)
      .flatMap((b, i) => [0.25, 0.75].map((t) => lerp(corners[i], b, t)))
    line = [corners[0], ...cut, corners[corners.length - 1]]
  }
  const trail = [line[0]]
  let over = 0
  for (let i = 1; i < line.length; i++) {
    const length = Math.hypot(
      line[i].x - line[i - 1].x,
      line[i].y - line[i - 1].y,
    )
    for (over += length; over >= 1; over--)
      trail.push(lerp(line[i - 1], line[i], 1 - (over - 1) / length))
  }
  return trail
}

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
  /** The word's rows, less what the nopal has taken the place of. */
  rows: () => readonly string[]
  /** Tell it where the word and the things over it are now. */
  place: (word: PixelGrid, boxes: Box[]) => void
  /** Move it on to `time` and draw it. `whole` says the word is all there. */
  draw: (ctx: CanvasRenderingContext2D, time: number, whole: boolean) => void
}

type Mode = 'stand' | 'away' | 'cruise' | 'turn' | 'land' | 'leap'
type Scene = { dt: number; whole: boolean; perch: Perch; width: number }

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

  let word: PixelGrid | null = null
  let trail: Point[] = []
  /** Seconds the word has been whole, which is what the nopal grows by. */
  let growing = 0
  /** The row of the word the nopal has grown up to. */
  let sprouted: number = NOPAL.top + NOPAL.rows
  let rows: readonly string[] = WORDMARK_ROWS
  let snake: Rattlesnake | null = null
  /** One with nothing under it any more, on its way down. */
  let dropped: Rattlesnake | null = null
  /** How far through the meal it is. */
  let course = 0
  let courseAge = 0

  const begin = (next: Mode) => {
    mode = next
    age = 0
    from = { x, y }
  }

  /** A point on the bird, among the snake's. */
  const onBird = ([back, down]: Spot, px: number) => ({
    x: x / px - heading * back,
    y: y / px + down,
  })

  const sprout = (row: number) => {
    if (row === sprouted) return
    sprouted = row
    const gap = '0'.repeat(R.to - R.from)
    rows = WORDMARK_ROWS.map((line, i) =>
      i < row ? line : line.slice(0, R.from) + gap + line.slice(R.to),
    )
  }
  // A still page is drawn once, and the word before the eagle.
  if (still) sprout(NOPAL.top)

  const paintNopal = (ctx: CanvasRenderingContext2D, grid: PixelGrid) => {
    const { cell, left, top, columns, rows: tall, scale } = NOPAL
    const hidden = (sprouted - top) * scale
    if (hidden >= tall * scale) return
    const l = Math.round(grid.x + left * grid.cw)
    const r = Math.round(grid.x + (left + columns) * grid.cw)
    const t = Math.round(grid.y + sprouted * grid.ch)
    const b = Math.round(grid.y + (top + tall) * grid.ch)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(
      sheet,
      (cell % SHEET.columns) * SHEET.width,
      Math.floor(cell / SHEET.columns) * SHEET.height + hidden,
      columns * scale,
      tall * scale - hidden,
      l,
      t,
      r - l,
      b - t,
    )
  }

  const paint = (
    ctx: CanvasRenderingContext2D,
    px: number,
    cell: number,
    right = 0,
    up = 0,
    area = cell < TAIL || cell === LEANING || cell === TEARING
      ? WHOLE_CELL
      : STANDING_AREA,
  ) => {
    const { columns, footX, footY } = SHEET
    const { left, top, width, height } = area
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

  /** What the meal has come to, or null once the snake is gone. */
  const eating = (dt: number): Pose | null => {
    if (!snake) return null
    if (still) return 'hold'
    courseAge += dt
    while (course < MEAL.length && courseAge >= MEAL[course].time) {
      courseAge -= MEAL[course].time
      course++
    }
    if (course === MEAL.length) {
      snake = null
      return null
    }
    const { pose, time, eaten } = MEAL[course]
    const before = MEAL[course - 1]?.eaten ?? 0
    snake.swallow(before + ((eaten - before) * courseAge) / time)
    return pose
  }

  /** The nopal comes up once there is a word, and a snake up it. They go when
   *  the word does. */
  const grow = (dt: number, whole: boolean) => {
    if (whole) {
      if (growing === 0) snake = rattlesnake()
      growing += dt
    } else if (growing > 0) {
      growing = 0
      dropped = snake
      snake = null
    }
    const bare = Math.max(0, 1 - growing / SPROUT_TIME)
    sprout(NOPAL.top + Math.round(NOPAL.rows * bare))
  }

  /** Move the snake on, underfoot and, if the pose has it there, in the bill. */
  const holdSnake = (dt: number, pose: Pose, px: number) => {
    const bill = BILL[pose]
    snake?.move(dt, bill ? onBird(bill, px) : null, onBird(TALONS, px))
  }

  /** On its feet: folding up from the landing, then its parts moving a
   *  little against each other, and the snake to see to. */
  const paintStanding = (
    ctx: CanvasRenderingContext2D,
    { dt, perch: { x: homeX, y: homeY, px } }: Scene,
  ) => {
    x = homeX
    y = homeY
    heading = HOMEWARD
    const folding = age < 0.2
    const pose = folding ? 'look' : eating(dt)
    if (pose) holdSnake(dt, pose, px)
    /** The snake, in front of the bird but under its toes. */
    const paintSnake = () => {
      snake?.draw(ctx, px, { x, y })
      if (snake) paint(ctx, px, LEGS, 0, 0, TOES_AREA)
    }
    if (folding) {
      paint(ctx, px, age < 0.1 ? WINGS_OPEN : WINGS_HALF_OPEN)
      return paintSnake()
    }
    const { head, wing, tail, breath } = fidgeting(dt)
    if (pose === 'lean' || pose === 'lift' || pose === 'tear') {
      snake?.draw(ctx, px, { x, y })
      return paint(ctx, px, pose === 'tear' ? TEARING : LEANING)
    }
    // Its knees give as it comes down, and straighten.
    const sink = Math.max(0, 1 - (age - 0.2) / 0.3)
    paint(ctx, px, TAIL, tail)
    paint(ctx, px, LEGS)
    paint(ctx, px, sink > 0.5 ? WING_LIFTED : wing, 0, breath - 2 * sink)
    paint(ctx, px, NECK, 0, breath - 2 * sink)
    if (pose === 'look') {
      paint(ctx, px, HEADS, 0, -2 * sink)
      return paintSnake()
    }
    // What it has in its bill goes behind the bill.
    paintSnake()
    if (pose === 'swallow') return paint(ctx, px, SWALLOWING)
    const busy = pose === 'hold' && head !== EYES_SHUT
    paint(ctx, px, busy ? HEADS + AHEAD : head, 0, -2 * sink)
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

    /** Level flight. Going out it turns past the perch, gliding on until there
     *  is something to come back for. Coming home it lands from the same
     *  place, or goes on by and round again. */
    cruise({ dt, width, perch: { x: homeX, y: homeY, px } }) {
      const mark = homeX + TURN_PAST * px
      const before = (heading * (mark - x)) / px
      const wanted = Math.abs(before) < 50 ? BANK_SPEED : CRUISE_SPEED
      const height = CRUISE_HEIGHT + RIDE * Math.sin(age * 2.4)
      speed += (wanted - speed) * ease(4, dt)
      x += heading * speed * px * dt
      y += (homeY - height * px - y) * ease(2, dt)
      const reached = heading * (mark - x) <= 0
      const baited = growing > HEAD_START

      if (heading === HOMEWARD) {
        if (reached && before > 0 && baited) begin('land')
        if (x < -OUT_OF_SIGHT * px) begin('away')
        return wings.cell(dt, before > 0 ? before / speed : Infinity)
      }
      x = Math.min(x, width + OUT_OF_SIGHT * px)
      if (!reached || !baited)
        return wings.cell(dt, Math.max(0, before) / speed)
      begin('turn')
      return TURN
    },

    turn({ perch: { px } }) {
      const t = age / TURN_TIME
      if (t < 1) {
        const wide = (BANK_SPEED * TURN_TIME * px) / Math.PI
        x = from.x + wide * Math.sin(t * Math.PI)
        y = from.y + TURN_DROP * px * Math.sin(t * Math.PI)
        return TURN + Math.floor(t * 7)
      }
      x = from.x
      y = from.y
      heading = HOMEWARD
      wings.from(0)
      begin('cruise')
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
        course = 0
        courseAge = 0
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
    rows: () => rows,
    place(grid, boxes) {
      word = grid
      perch = findPerch(grid, boxes)
      trail = trailOver(grid, perch)
      if (!still) return
      // As on the flag, the snake caught mid-wriggle.
      ;({ x, y } = perch)
      heading = HOMEWARD
      snake = rattlesnake()
      snake.crawl(60, trail)
      for (let t = 0; t < POSED; t += 0.05) holdSnake(0.05, 'hold', perch.px)
    },
    draw(ctx, time, whole) {
      const dt = Math.min(0.1, Math.max(0, (time - last) / 1000))
      last = time
      if (!perch || !word) return
      const { px } = perch
      age += dt
      if (!still) grow(dt, whole)
      if (mode === 'stand' && !whole) {
        speed = LEAP_SPEED
        begin('leap')
      }

      paintNopal(ctx, word)
      if (dropped) {
        dropped.move(dt, null, null)
        dropped.draw(ctx, px, perch)
        if (dropped.top() * px > ctx.canvas.height) dropped = null
      }

      const scene = { dt, whole, perch, width: ctx.canvas.width }
      if (mode === 'stand') return paintStanding(ctx, scene)
      snake?.crawl(dt, trail)
      snake?.draw(ctx, px, perch)
      paint(ctx, px, flight[mode](scene))
    },
  }
}
