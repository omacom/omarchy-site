// Only the server needs the source palettes before the stylesheets load.
import { OMARCHY_MARK_PATH } from '@/components/Brand'
import { FIELD_SHADES, faviconHref, faviconSvg } from '@/lib/favicon'

import stockThemes from '../styles.css?raw'

const nationalThemes = import.meta.glob<string>('../national-themes/*.css', {
  query: '?raw',
  import: 'default',
  eager: true,
})
export function themeHead(theme: string) {
  const block = [stockThemes, ...Object.values(nationalThemes)]
    .find((css) => css.includes(`[data-theme='${theme}'] {`))
    ?.split(`[data-theme='${theme}'] {`)[1]
    .split('}')[0]
  if (!block) throw new Error(`No stylesheet for theme ${theme}`)
  const token = (name: string) => {
    const color = new RegExp(`--t-${name}:\\s*(#[0-9a-f]{6});`, 'i').exec(
      block,
    )?.[1]
    if (!color) throw new Error(`No --t-${name} for theme ${theme}`)
    return color.toLowerCase()
  }

  const bands = FIELD_SHADES.map((shade) => token(`field-${shade}`))
  return {
    favicon: faviconHref(faviconSvg(bands, OMARCHY_MARK_PATH)),
    bg: token('bg'),
    'field-bg': token('field-bg'),
  }
}
