/** A box on the map, in its units, to glide onto. */
export type MapBox = { x: number; y: number; width: number; height: number }

export function wholeMap(width: number, height: number): MapBox {
  return { x: 0, y: 0, width, height }
}

/** Slide the frame onto the map without changing the zoom. */
export function fitOnMap(box: MapBox, width: number, height: number): MapBox {
  if (!(width > 0) || !(height > 0)) return box
  if (box.width >= width || box.height >= height) return wholeMap(width, height)
  return {
    ...box,
    x: Math.max(0, Math.min(box.x, width - box.width)),
    y: Math.max(0, Math.min(box.y, height - box.height)),
  }
}

/** The box around a set of points, with room to breathe and never so
 *  small that a dot would be huge. Empty means the whole map. */
export function boxAround(
  points: { x: number; y: number }[],
  width: number,
  height: number,
): MapBox {
  const finite = points.filter(
    (p) => Number.isFinite(p.x) && Number.isFinite(p.y),
  )
  if (finite.length === 0 || !(width > 0) || !(height > 0)) {
    return wholeMap(width, height)
  }
  const xs = finite.map((p) => p.x)
  const ys = finite.map((p) => p.y)
  const pad = 40
  const x0 = Math.min(...xs) - pad
  const x1 = Math.max(...xs) + pad
  const y0 = Math.min(...ys) - pad
  const y1 = Math.max(...ys) + pad
  // Use the same fraction of both axes to keep the map's aspect ratio.
  const fraction = Math.max(1 / 4, (x1 - x0) / width, (y1 - y0) / height)
  const w = width * fraction
  const h = height * fraction
  return fitOnMap(
    { x: (x0 + x1 - w) / 2, y: (y0 + y1 - h) / 2, width: w, height: h },
    width,
    height,
  )
}

/** Lower paints first. Upcoming pins paint above past ones, and a lit
 *  pin paints above a dimmed one from the same time. */
export function pinPaintOrder(
  a: { past: boolean; shown: boolean },
  b: { past: boolean; shown: boolean },
): number {
  return Number(b.past) - Number(a.past) || Number(a.shown) - Number(b.shown)
}
