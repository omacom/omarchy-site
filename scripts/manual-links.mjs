import { existsSync, readFileSync } from 'node:fs'

// IDs follow translated headings. Match sections by the project links
// inside them, even if a translation skips or reorders a heading.
export function manualLinks(locale) {
  const file = new URL(`../src/i18n/${locale}/manual.json`, import.meta.url)
  if (!existsSync(file)) return {}
  const chapters = JSON.parse(readFileSync(file, 'utf8'))
  const links = {}
  function section(slug, english, link) {
    const chapter = chapters.find((c) => c.slug === slug)
    const part = chapter?.html
      .split('<h2 ')
      .find((s) => s.includes(`href="${link}"`))
    const id = part?.match(/^id="([^"]+)"/)?.[1]
    if (id) links[`/manual/${slug}/#${english}`] = `/manual/${slug}/#${id}`
  }
  section('development-tools', 'alternative-editors', 'https://neovim.io/')
  section('development-tools', 'environment', 'https://mise.jdx.dev/')
  section('gaming', 'lutris-windows-games', 'https://lutris.net/')
  section(
    'gaming',
    'moonlight-game-streaming-from-a-pc',
    'https://github.com/moonlight-stream/moonlight-qt',
  )
  return links
}
