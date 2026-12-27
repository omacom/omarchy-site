import { NOT_FOUND_HEIGHT, NOT_FOUND_WIDTH } from '@/data/not-found-bitmap'
import { WORDMARK_HEIGHT, WORDMARK_WIDTH } from '@/data/wordmark-bitmap'
import { WORD_MARGIN } from '@/lib/word-margin'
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

/** Brand gradient bands as wordmark pixel rows, shared by wordmark and mark. */
const BRAND_BANDS: [color: string, rows: number][] = [
  ['var(--t-field-crest)', 5],
  ['var(--t-field-hover)', 2],
  ['var(--t-field-lit)', 4],
  ['var(--t-field-mid)', 3],
  ['var(--t-field-dim)', 5],
]
const BAND_ROWS = BRAND_BANDS.reduce((sum, [, rows]) => sum + rows, 0)

/** Band edges in percent of the height. */
const BAND_STOPS = BRAND_BANDS.reduce<{
  stops: [string, number, number][]
  rows: number
}>(
  ({ stops, rows }, [color, band]) => {
    const pct = (n: number) => Math.round((n / BAND_ROWS) * 100000) / 1000
    return {
      stops: [...stops, [color, pct(rows), pct(rows + band)]],
      rows: rows + band,
    }
  },
  { stops: [], rows: 0 },
).stops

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
          {BAND_STOPS.flatMap(([color, from, to]) => [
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
  const hero = rest['data-hero-wordmark']
  const emblem = hero ? 'var(--t-word-emblem, none), ' : ''
  const fill = hero ? 'var(--t-word-fill, none), ' : ''
  const mask = `${emblem}${fill}url(/brand/omarchy-wordmark.svg) 0 0 / 100% 100% no-repeat`
  const word = {
    background: `${emblem}${background ?? ''} currentColor`,
    mask,
    WebkitMask: mask,
  }
  return (
    <div
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      style={{
        aspectRatio: '4131 / 950',
        ...(hero ? { position: 'relative' } : word),
      }}
      {...rest}
    >
      {hero && (
        <>
          <div style={{ position: 'absolute', inset: 0, ...word }} />
          {/* Keep the four trigrams outside the word's mask. */}
          <div
            style={{
              position: 'absolute',
              inset: `${(-100 * WORD_MARGIN) / WORDMARK_HEIGHT}% ${(-100 * WORD_MARGIN) / WORDMARK_WIDTH}%`,
              background:
                'var(--t-word-around, none) 0 0 / 100% 100% no-repeat',
              pointerEvents: 'none',
            }}
          />
        </>
      )}
    </div>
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
