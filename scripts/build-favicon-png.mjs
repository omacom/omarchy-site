// PNG fallback for browsers without SVG favicons.
import sharp from 'sharp'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { FIELD_SHADES, faviconSvg } from '../src/lib/favicon.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const css = fs.readFileSync(path.join(root, 'src/styles.css'), 'utf8')
const brand = fs.readFileSync(
  path.join(root, 'src/components/Brand.tsx'),
  'utf8',
)

const block = css.split(`[data-theme='tokyo-night'] {`)[1].split('}')[0]
const bands = FIELD_SHADES.map(
  (shade) =>
    new RegExp(`--t-field-${shade}:\\s*(#[0-9a-f]{6});`, 'i').exec(block)[1],
)
const markPath = /OMARCHY_MARK_PATH =\s*'([^']+)'/.exec(brand)[1]

// The light tab's version only: no dark-mode rule for a still image.
const svg = faviconSvg(bands, markPath).replace(/<style>.*?<\/style>/, '')
const out = path.join(root, 'assets/images/favicon.png')
await sharp(Buffer.from(svg), { density: 72 * (300 / 1200) * 4 })
  .resize(300, 300)
  .png()
  .toFile(out)
console.log(`favicon.png: Tokyo Night, light tab`)
