/**
 * The hero's pixel grid, in device pixels, for a field `across` by `down` of
 * them. Rows are a whole number of pixels tall. Columns share out the width
 * from edge to edge, so where it doesn't divide, about one in thirty is drawn
 * a pixel wider.
 */
export function fitCells(across: number, down: number, dpr: number) {
  // The 81 cells of the word take 88% of the padded window, up to 896px.
  const word = Math.min((across / dpr - 48) * 0.88, 896) * dpr
  const usual = Math.max(1, Math.round(word / 81))
  let row = usual
  // The nearest size within a tenth that divides the window both ways wins:
  // 10px, not 11, at 1920x1080.
  const min = Math.round(usual * 0.9)
  for (let off = Math.round(usual / 10); off >= 0; off--)
    for (const size of [usual + off, usual - off])
      if (size >= min && across % size === 0 && down % size === 0) row = size
  return { row, col: across / Math.max(1, Math.floor(across / row)) }
}

/**
 * Keeps --pxc-fit and --pxr-fit on the root, a cell's width and height, and
 * puts each hero on the grid. Runs from the head, before the first paint, so
 * it can't use anything outside itself.
 */
export function pixelGrid(fit: typeof fitCells) {
  const root = document.documentElement
  const publish = (
    el: HTMLElement,
    cell: ReturnType<typeof fitCells>,
    dpr: number,
  ) => {
    el.style.setProperty('--pxc-fit', `${cell.col / dpr}px`)
    el.style.setProperty('--pxr-fit', `${cell.row / dpr}px`)
  }

  /**
   * Moves a hero's word onto the grid, and on wide windows its callout and
   * buttons, which are whole cells there. Returns the cell, and in cells from
   * the hero's top left corner, where the word starts and the buttons end.
   */
  const fitHero = (hero: HTMLElement) => {
    const word = hero.querySelector<HTMLElement>('[data-hero-cells]')!
    const column = word.closest<HTMLElement>('[data-hero-column]')!
    const buttons = hero.querySelector<HTMLElement>('[data-hero-cta]')!
    const dpr = devicePixelRatio
    const across = Math.round(hero.getBoundingClientRect().width * dpr)
    let cell = fit(across, Math.round(root.clientHeight * dpr), dpr)
    // The 404's word is wider, so on a narrow window its cells are smaller.
    const most = Math.floor(
      (across - 48 * dpr) / Number(word.dataset.heroCells),
    )
    if (most < cell.row)
      cell = { row: most, col: across / Math.floor(across / most) }
    publish(hero, cell, dpr)

    column.style.left = column.style.top = buttons.style.top = ''
    const from = hero.getBoundingClientRect()
    const leftOf = (el: Element) => el.getBoundingClientRect().left - from.left
    const nearest = (px: number, size: number) => Math.round((px * dpr) / size)
    /** Where a line of the grid is, on the whole device pixel it's drawn on. */
    const line = (count: number, size: number) => Math.round(count * size) / dpr

    // The browser paints the mask on whole CSS pixels. At a zoom, the
    // nearest grid line that lands on one can be a few cells away.
    const snap = (at: number, size: number) => {
      const near = nearest(at, size)
      for (const delta of [0, -1, 1, -2, 2, -3, 3]) {
        const px = ((near + delta) * size) / dpr
        if (Math.abs(px - Math.round(px)) < 0.001) return near + delta
      }
      return near
    }
    const x = leftOf(word)
    const y = word.getBoundingClientRect().top - from.top
    const left = snap(x, cell.col)
    const top = snap(y, cell.row)
    column.style.left = `${Math.round((left * cell.col) / dpr) - x}px`
    column.style.top = `${line(top, cell.row) - y}px`

    // Their block's bottom, since the intro moves the buttons themselves.
    const end = buttons.parentElement!.getBoundingClientRect().bottom - from.top
    const wide = matchMedia('(width >= 64rem)').matches
    const below = wide
      ? nearest(end, cell.row)
      : Math.ceil((end * dpr) / cell.row - 0.01)
    if (wide) buttons.style.top = `${line(below, cell.row) - end}px`

    for (const row of hero.querySelectorAll('[data-hero-line]')) {
      const items = [...row.children] as HTMLElement[]
      for (const item of items) item.style.width = item.style.left = ''
      if (!wide) continue
      const cols = items.map((item) =>
        Math.ceil((item.getBoundingClientRect().width * dpr) / cell.col - 0.01),
      )
      items.forEach((item, i) => {
        item.style.width = `${(cols[i] * cell.col) / dpr}px`
      })
      const xs = items.map(leftOf)
      const starts = xs.map(
        (at) => nearest(xs[0], cell.col) + nearest(at - xs[0], cell.col),
      )
      items.forEach((item, i) => {
        item.style.width = `${line(starts[i] + cols[i], cell.col) - line(starts[i], cell.col)}px`
      })
      items.forEach((item, i) => {
        item.style.left = `${line(starts[i], cell.col) - leftOf(item)}px`
      })
    }
    return { ...cell, left, top, below }
  }

  const fitPage = () => {
    const dpr = devicePixelRatio
    const across = Math.round(root.clientWidth * dpr)
    publish(root, fit(across, Math.round(root.clientHeight * dpr), dpr), dpr)
    document
      .querySelectorAll<HTMLElement>('[data-hero-sentinel]')
      .forEach(fitHero)
  }
  fitPage()
  addEventListener('resize', fitPage)
  document.fonts.addEventListener('loadingdone', fitPage)
  // Before an incoming page paints: its own scripts only run after that.
  document.addEventListener('astro:after-swap', fitPage)
  return { fitHero }
}

declare global {
  interface Window {
    pixelGrid: ReturnType<typeof pixelGrid>
  }
}

export const pixelGridScript = `window.pixelGrid=(${pixelGrid})(${fitCells})`

/** The hero section's last child, to fit it before the first paint. */
export const fitHeroScript =
  'pixelGrid.fitHero(document.currentScript.parentElement)'

/**
 * A bitmap's lit cells as a CSS mask that stretches with its box. The brand
 * SVGs keep their own 51x50 cells, and would miss the canvas's square ones.
 */
export function bitmapMask(rows: readonly string[]) {
  const path = rows
    .flatMap((row, y) =>
      [...row.matchAll(/1+/g)].map(
        ({ 0: { length }, index }) => `M${index} ${y}h${length}v1h-${length}z`,
      ),
    )
    .join('')
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${rows[0].length} ${rows.length}' preserveAspectRatio='none' shape-rendering='crispEdges'><path d='${path}'/></svg>`
  return `url("data:image/svg+xml,${svg.replace(/[<>#%"]/g, encodeURIComponent)}")`
}
