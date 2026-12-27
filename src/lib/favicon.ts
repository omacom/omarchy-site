// Preserve the order of the five shades as we move them away from the tab color.
export const FIELD_SHADES = ['crest', 'hover', 'lit', 'mid', 'dim']
// The square mark is 15 cells tall, split 4, 2, 3, 2, 4.
const edges = [0, 26.667, 40, 60, 73.333, 100]

export const TAB_GROUNDS = { light: '#ffffff', dark: '#202124' } as const
/** How far the band nearest a tab's colour stands off it. */
export const TAB_CONTRAST = 2

const toLinear = (c: number) =>
  c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
const toGamma = (c: number) =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055

function linearRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
    toLinear(v / 255),
  )
}

/** WCAG contrast between two #rrggbb colours. */
export function contrast(a: string, b: string) {
  const luminance = (hex: string) => {
    const [r, g, b] = linearRgb(hex)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

function toOklab(hex: string): [number, number, number] {
  const [r, g, b] = linearRgb(hex)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function oklabToLinear(L: number, A: number, B: number) {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

/** An OKLab colour as hex, giving up chroma until it fits in sRGB. */
function fromOklab(L: number, A: number, B: number) {
  let rgb = oklabToLinear(L, A, B)
  for (let i = 0; i < 40 && rgb.some((v) => v < -1e-4 || v > 1 + 1e-4); i++) {
    A *= 0.92
    B *= 0.92
    rgb = oklabToLinear(L, A, B)
  }
  return (
    '#' +
    rgb
      .map((v) =>
        Math.round(toGamma(Math.min(1, Math.max(0, v))) * 255)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  )
}

/** The bands as a tab shows them: unchanged where every band stands
 *  clear of it, else drawn in toward the end furthest from it. */
export function forTab(bands: string[], tab: string) {
  const lab = bands.map(toOklab)
  const ground = toOklab(tab)[0]
  const away = (i: number) => Math.abs(lab[i][0] - ground)
  const indices = bands.map((_, i) => i)
  const near = indices.reduce((a, i) => (away(i) < away(a) ? i : a))
  const far = indices.reduce((a, i) => (away(i) > away(a) ? i : a))
  if (contrast(bands[near], tab) >= TAB_CONTRAST) return [...bands]
  const anchor = lab[far][0]
  let toned = [...bands]
  for (let step = 99; step >= 0; step--) {
    const k = step / 100
    toned = lab.map(([L, A, B]) => fromOklab(anchor + (L - anchor) * k, A, B))
    if (contrast(toned[near], tab) >= TAB_CONTRAST) break
  }
  return toned
}

export function faviconSvg(bands: string[], path: string) {
  const light = forTab(bands, TAB_GROUNDS.light)
  const dark = forTab(bands, TAB_GROUNDS.dark)
  const gradient = light
    .flatMap((color, i) =>
      [edges[i], edges[i + 1]].map(
        (offset) =>
          `<stop class="b${i}" offset="${offset}%" stop-color="${color}"/>`,
      ),
    )
    .join('')
  const darkTab = dark.some((color, i) => color !== light[i])
    ? `<style>@media (prefers-color-scheme:dark){${dark
        .map((color, i) => `.b${i}{stop-color:${color}}`)
        .join('')}}</style>`
    : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200">${darkTab}<defs><linearGradient id="b" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1200">${gradient}</linearGradient></defs><path fill="url(#b)" fill-rule="evenodd" clip-rule="evenodd" d="${path}"/></svg>`
}

export const faviconHref = (svg: string) =>
  `data:image/svg+xml,${encodeURIComponent(svg)}`
