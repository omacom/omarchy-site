import { NOT_FOUND_HEIGHT, NOT_FOUND_WIDTH } from '@/data/not-found-bitmap'
import { cn } from '@/lib/utils'

/** The square-spiral glyph from public/brand/omarchy-logo.svg, inlined. The
 *  favicon is drawn from this same path, so the two cannot drift apart. */
export const OMARCHY_MARK_PATH =
  'm1200 1200h-480v-80h400v-1040h-479.996v160h-400v720h720v-720h-80v-80h159.996v880h-400v160h-640v-1200h1200zm-1120-80h480v-80h-400l.004-400h-80.004zm0-560h80.004v-400h400v-80h-480.004z'

export function OmarchyMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 1200"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d={OMARCHY_MARK_PATH}
      />
    </svg>
  )
}

type Bands = [color: string, rows: number][]

/** The wordmark's gradient bands, in its 19 pixel rows. */
const BRAND_BANDS: Bands = [
  ['var(--t-field-crest)', 4],
  ['var(--t-field-hover)', 3],
  ['var(--t-field-lit)', 4],
  ['var(--t-field-mid)', 3],
  ['var(--t-field-dim)', 5],
]

/** The square logo's bands, in its 15 cells: the same five shades, split
 *  to its own grid. */
const MARK_BANDS: Bands = [
  ['var(--t-field-crest)', 4],
  ['var(--t-field-hover)', 2],
  ['var(--t-field-lit)', 3],
  ['var(--t-field-mid)', 2],
  ['var(--t-field-dim)', 4],
]

/** Band edges in percent of the height. */
function bandStops(bands: Bands) {
  const total = bands.reduce((sum, [, rows]) => sum + rows, 0)
  const pct = (n: number) => Math.round((n / total) * 100000) / 1000
  let rows = 0
  return bands.map(([color, band]): [string, number, number] => {
    const from = rows
    rows += band
    return [color, pct(from), pct(rows)]
  })
}
const BAND_STOPS = bandStops(BRAND_BANDS)
const MARK_STOPS = bandStops(MARK_BANDS)

export function OmarchyMarkDrawn({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 1200"
      fill="none"
      stroke="url(#mark-bands)"
      strokeWidth="80"
      aria-hidden="true"
      className={cn('mark-draw', className)}
    >
      <defs>
        <linearGradient
          id="mark-bands"
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="0"
          x2="0"
          y2="1200"
        >
          {MARK_STOPS.flatMap(([color, from, to]) => [
            <stop
              key={`${color}-from`}
              offset={`${from}%`}
              stopColor={color}
            />,
            <stop key={`${color}-to`} offset={`${to}%`} stopColor={color} />,
          ])}
        </linearGradient>
      </defs>
      <path pathLength={1} d="M640 1160H40V40H1160V1160H720" />
      <path pathLength={1} d="M600 40V200" />
      <path pathLength={1} d="M640 200H200V1000H1000V200H880" />
      <path pathLength={1} d="M600 1160V1040" />
      <path pathLength={1} d="M40 600H200" />
    </svg>
  )
}

/** The brand bands as a background, for any mark. */
export const BRAND_GRADIENT = `linear-gradient(to bottom, ${BAND_STOPS.map(
  ([color, from, to]) => `${color} ${from}% ${to}%`,
).join(', ')})`

/** The word's colours: a theme's own, laid out for the OMARCHY word (a
 *  national theme's flag, as `--t-word`), else the brand bands. */
export const WORDMARK_BANDS = `var(--t-word, ${BRAND_GRADIENT})`

type WordmarkProps = {
  className?: string
  label?: string
  /** A CSS background-image to wear instead of the flat currentColor. */
  background?: string
  'data-hero-wordmark'?: boolean
}

/**
 * The pixel wordmark as a mask over currentColor. Masking the shipped SVG
 * keeps one source of truth for the 211 rects while letting the fill be a
 * theme token.
 */
export function OmarchyWordmark({
  className,
  label,
  background,
  ...rest
}: WordmarkProps) {
  return (
    <div
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      style={{
        aspectRatio: '4131 / 950',
        backgroundColor: 'currentColor',
        backgroundImage: background,
        maskImage: 'url(/brand/omarchy-wordmark.svg)',
        maskRepeat: 'no-repeat',
        maskSize: '100% 100%',
        WebkitMaskImage: 'url(/brand/omarchy-wordmark.svg)',
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskSize: '100% 100%',
      }}
      {...rest}
    />
  )
}

export function NotFoundWordmark({ className, label, ...rest }: WordmarkProps) {
  return (
    <div
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      style={{
        aspectRatio: `${NOT_FOUND_WIDTH * 51} / ${NOT_FOUND_HEIGHT * 50}`,
        backgroundColor: 'currentColor',
        maskImage: 'url(/brand/not-found-wordmark.svg)',
        maskRepeat: 'no-repeat',
        maskSize: '100% 100%',
        WebkitMaskImage: 'url(/brand/not-found-wordmark.svg)',
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskSize: '100% 100%',
      }}
      {...rest}
    />
  )
}
