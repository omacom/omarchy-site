type Context = Pick<
  CanvasRenderingContext2D,
  'fillStyle' | 'fillRect' | 'beginPath' | 'rect' | 'fill'
>

/** One source pixel per lattice cell. CSS scales the field; fine-detail
 * effects have their own device-resolution surface. */
export function createPixelRenderer(ctx: Context) {
  let cols = 0
  let rows = 0
  let colors: readonly string[] = []
  let previous = new Uint8Array(0)
  let batches: number[][] = []
  let invalid = true
  let fullDamage = true

  return {
    setGrid(width: number, height: number) {
      cols = width
      rows = height
      if (previous.length !== cols * rows)
        previous = new Uint8Array(cols * rows)
      invalid = true
    },
    setPalette(next: readonly string[]) {
      colors = next
      batches = colors.map(() => [])
      invalid = true
    },
    begin(full = false) {
      for (const batch of batches) batch.length = 0
      fullDamage = invalid || full
      if (!invalid && !full) return
      ctx.fillStyle = colors[0]
      ctx.fillRect(0, 0, cols, rows)
      previous.fill(0)
      invalid = false
    },
    cell(index: number, color: number) {
      if (index < 0 || index >= previous.length) return
      if (previous[index] === color) return
      previous[index] = color
      batches[color].push(index)
    },
    flush() {
      for (let color = 0; color < batches.length; color++) {
        const cells = batches[color]
        if (cells.length === 0) continue
        ctx.fillStyle = colors[color]
        ctx.beginPath()
        for (const index of cells) {
          if (previous[index] !== color) continue
          ctx.rect(index % cols, Math.floor(index / cols), 1, 1)
        }
        ctx.fill()
      }
    },
    /** Whether a sampled patch needs refreshing after this frame. */
    hasDamage(x: number, y: number, width: number, height: number) {
      if (
        width <= 0 ||
        height <= 0 ||
        x >= cols ||
        y >= rows ||
        x + width <= 0 ||
        y + height <= 0
      )
        return false
      if (fullDamage) return true
      // Include partially sampled edge cells, but not a touching neighbour.
      const left = Math.floor(x)
      const top = Math.floor(y)
      const right = x + width
      const bottom = y + height
      for (let color = 0; color < batches.length; color++) {
        for (const index of batches[color]) {
          if (previous[index] !== color) continue
          const c = index % cols
          const r = Math.floor(index / cols)
          if (c >= left && c < right && r >= top && r < bottom) return true
        }
      }
      return false
    },
  }
}
