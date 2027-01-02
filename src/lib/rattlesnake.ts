/**
 * The rattlesnake that lives on the nopal. It comes up the plant along a
 * trail and rests at the top, head raised. Once caught it is a chain of joints
 * that hangs and wriggles, held wherever the talons or the bill have it, and
 * that goes down the eagle's throat head first. Everything is in pixels of
 * the eagle's art.
 */

export type Point = { x: number; y: number }

const JOINTS = 31
const LAST = JOINTS - 1
/** Pixels from a joint to the next. */
const LINK = 3
/** The joint the bill takes it by, behind the head. */
const NECK = 3
/** Where its ringed tail begins, and the rattle after it. */
const TAIL = 21
const RATTLE = 25

/** Seconds up the trail, however long, but for slowing down at the end. */
const CLIMB_TIME = 1.6
const STEP = 1 / 120
const GRAVITY = 300
/** What it keeps of its speed from one step to the next. */
const GLIDE = 0.985
const WRIGGLE = 900
/** Pinned but not yet bitten it rears up to face the eagle: where to, from the
 *  talons, how hard, and how far it sways. */
const REARED = { x: -21, y: -19 }
const REAR = 170
const SWAY = 4

const INK = {
  edge: '#24150b',
  skin: '#e8d59c',
  light: '#fff4cf',
  diamond: '#5b3318',
  horn: '#d99a34',
  tongue: '#d3213f',
}

export type Rattlesnake = {
  /** Go on up a trail, whose points are a pixel apart, and rest at its end. */
  crawl: (dt: number, trail: Point[]) => void
  /** Move it on once caught, or falling. Whatever holds it is given as a
   *  point, or null. The talons take it by whatever is nearest them. */
  move: (dt: number, bill: Point | null, talons: Point | null) => void
  /** Have this share of it down the eagle's throat, 0 to 1. */
  swallow: (share: number) => void
  /** The highest any of it is, to know when it has fallen out of sight. */
  top: () => number
  /** Draw it, on the pixel grid of an eagle with its feet at `feet`. */
  draw: (ctx: CanvasRenderingContext2D, px: number, feet: Point) => void
}

/** A snake about to come out at the foot of a trail. */
export function rattlesnake(): Rattlesnake {
  const joints = Array.from({ length: JOINTS }, () => ({
    x: 0,
    y: 0,
    wasX: 0,
    wasY: 0,
  }))
  /** How far up the trail its snout is, and the last joint out so far. */
  let crawled = 0
  let last = 0
  let clock = 0
  let spare = 0
  /** Joints swallowed, and part of the next. */
  let gone = 0
  /** The joint under the talons, while they have it. */
  let grip = 0
  let gripped = false
  let bitten = false
  let billWas: Point | null = null
  let talonsWas: Point | null = null

  /** The first joint still outside the eagle. */
  const first = () => Math.floor(gone)

  const step = (bill: Point | null, talons: Point | null, rearing: boolean) => {
    clock += STEP
    const from = first()
    // The less of it there is, the less fight.
    const fight = WRIGGLE * (1 - gone / LAST)
    for (let i = from; i <= last; i++) {
      const joint = joints[i]
      const a = joints[Math.max(from, i - 1)]
      const b = joints[Math.min(last, i + 1)]
      const run = Math.hypot(b.x - a.x, b.y - a.y) || 1
      // A wave running down its body, pushing sideways.
      const push = fight * Math.sin(i * 0.62 - clock * 8)
      let forceX = (-(b.y - a.y) / run) * push
      let forceY = ((b.x - a.x) / run) * push + GRAVITY
      if (rearing && talons && i <= NECK) {
        const sway = SWAY * Math.sin(clock * 5)
        forceX += REAR * (talons.x + REARED.x + sway - joint.x)
        forceY += REAR * (talons.y + REARED.y - joint.y)
      }
      const x = joint.x + (joint.x - joint.wasX) * GLIDE + forceX * STEP * STEP
      const y = joint.y + (joint.y - joint.wasY) * GLIDE + forceY * STEP * STEP
      joint.wasX = joint.x
      joint.wasY = joint.y
      joint.x = x
      joint.y = y
    }
    for (let pass = 0; pass < 10; pass++) {
      for (let i = from; i < last; i++) {
        const length = i === from ? LINK * (1 - (gone % 1)) : LINK
        space(joints[i], joints[i + 1], length)
        // It bends, but not double.
        if (i + 2 <= last) keepApart(joints[i], joints[i + 2], LINK * 1.7)
      }
      if (bill) pin(joints[Math.max(NECK, from)], bill)
      if (talons && gripped) pin(joints[grip], talons)
    }
  }

  /** Visit its points from the snout to the rattle, a pixel apart. */
  const along = (visit: (x: number, y: number, at: number) => void) => {
    for (let i = first(); i < last; i++) {
      const a = joints[i]
      const b = joints[i + 1]
      for (let s = 0; s < LINK; s++) {
        const t = s / LINK
        visit(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, i * LINK + s)
      }
    }
  }

  const nearest = ({ x, y }: Point) => {
    let best = 0
    let least = Infinity
    for (let i = 0; i <= last; i++) {
      const gap = Math.hypot(joints[i].x - x, joints[i].y - y)
      if (gap >= least) continue
      best = i
      least = gap
    }
    return best
  }

  return {
    crawl(dt, trail) {
      clock += dt
      const end = trail.length - 1
      const slowing = (end - crawled) * (1 - Math.exp(-6 * dt))
      crawled += Math.min((end / CLIMB_TIME) * dt, slowing)
      last = Math.min(LAST, Math.floor(crawled / LINK))
      for (let i = 0; i <= last; i++) {
        const { x, y } = trail[Math.round(crawled - i * LINK)]
        // Its head never quite keeps still.
        const sway = 1.6 * Math.sin(clock * 3.5) * Math.max(0, 1 - i / 7)
        pin(joints[i], { x: x + sway, y })
        joints[i].wasX = joints[i].x
        joints[i].wasY = joints[i].y
      }
    },
    move(dt, bill, talons) {
      if (talons && !gripped && !bitten) {
        gripped = true
        grip = nearest(talons)
      }
      if (bill) bitten = true
      if (bill && talons && gripped) {
        // Pulled up through the claws as the end in the bill gets shorter.
        const gap = Math.hypot(bill.x - talons.x, bill.y - talons.y)
        const taut = Math.max(NECK, first()) + Math.ceil(gap / LINK)
        grip = Math.max(grip, taut + 2)
      }
      if (!talons || grip >= RATTLE) gripped = false
      const still = talons?.x === talonsWas?.x && talons?.y === talonsWas?.y
      const rearing = still && gripped && !bitten
      spare += dt
      const steps = Math.floor(spare / STEP)
      spare -= steps * STEP
      for (let i = 1; i <= steps; i++) {
        step(
          bill && lerp(billWas ?? bill, bill, i / steps),
          talons && lerp(talonsWas ?? talons, talons, i / steps),
          rearing,
        )
      }
      billWas = bill
      talonsWas = talons
    },
    swallow(share) {
      gone = share * LAST
    },
    top: () => Math.min(...joints.slice(first(), last + 1).map(({ y }) => y)),
    draw(ctx, px, feet) {
      const left = Math.round(feet.x)
      const top = Math.round(feet.y)
      const dot = (x: number, y: number, size: number, ink: string) => {
        const half = (size - 1) / 2
        ctx.fillStyle = ink
        ctx.fillRect(
          left + Math.round(x - feet.x / px - half) * px,
          top + Math.round(y - feet.y / px - half) * px,
          size * px,
          size * px,
        )
      }
      const shake = Math.sin(clock * 90) > 0 ? 1 : -1
      along((x, y, at) => {
        dot(x, y + (at >= RATTLE * LINK ? shake : 0), girth(at) + 2, INK.edge)
      })
      along((x, y, at) => {
        if (at < TAIL * LINK) dot(x, y, girth(at), INK.skin)
      })
      along((x, y, at) => {
        if (at >= RATTLE * LINK) {
          // Beads, the edge showing between them.
          if (at % 4 === 0) dot(x, y + shake, 3, INK.horn)
        } else if (at >= TAIL * LINK) {
          // Rings, the same way.
          if (at % 5 === 3) dot(x, y, 3, INK.light)
        } else if (at >= NECK * LINK) {
          const part = at % 9
          if (part === 0) dot(x, y, 1, INK.light)
          if (part === 2 || part === 6) dot(x, y, 1, INK.diamond)
          if (part > 2 && part < 6) dot(x, y, 3, INK.diamond)
        }
      })
      if (gone > 0 || last < 2) return
      const [snout, eye, nape] = joints
      const long = Math.hypot(snout.x - nape.x, snout.y - nape.y) || 1
      const ahead = (snout.x - nape.x) / long
      const down = (snout.y - nape.y) / long
      dot(eye.x - Math.abs(down), eye.y - Math.abs(ahead), 1, INK.edge)
      // The tongue, in and out.
      if (bitten || clock % 0.9 > 0.22) return
      for (let s = 2; s < 5; s++)
        dot(snout.x + ahead * s, snout.y + down * s, 1, INK.tongue)
    },
  }
}

/** How wide it is this many pixels from the snout. */
function girth(at: number) {
  if (at < 2) return 2
  if (at < 6) return 4
  if (at < NECK * LINK) return 2
  return at < TAIL * LINK ? 4 : 3
}

/** The point this share of the way from one to the other. */
export function lerp(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }
}

function pin(joint: Point, { x, y }: Point) {
  joint.x = x
  joint.y = y
}

/** Move two joints, each as much, until they are `length` apart. */
function space(a: Point, b: Point, length: number) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const now = Math.hypot(dx, dy) || 0.001
  const share = (now - length) / now / 2
  a.x += dx * share
  a.y += dy * share
  b.x -= dx * share
  b.y -= dy * share
}

/** The same, if they are nearer than that. */
function keepApart(a: Point, b: Point, length: number) {
  if (Math.hypot(b.x - a.x, b.y - a.y) < length) space(a, b, length)
}
