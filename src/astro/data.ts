import path from 'node:path'
import sharp from 'sharp'
import { translateHtml } from '../i18n/content'
import { t } from '../i18n/site'
import { manualChapters } from './manual-chapters'
import pagesJson from '../data/pages.json'
import pluginsJson from '../data/plugins.json'
import { FEATURED_PLUGIN_IDS } from '../lib/featured-plugins'
import { loadNews, summarize } from '../lib/news'
import type { NewsPost, NewsSummary } from '../lib/news'
import { toCatalogueEntry } from '../lib/plugin-filter'
import type { CatalogueEntry, Engagement } from '../lib/plugin-filter'

export type { ManualChapter } from './manual-chapters'
export type { NewsPost, NewsSummary }
export type PortedPage = {
  title: string
  html: string
  seoTitle?: string
  description?: string
  presentation?: string
}

const HEADING_LINK =
  /<h([23])([^>]*)>([\s\S]*?)\s*<a class="manual__heading-link"([^>]*)>#<\/a><\/h\1>/g

function retargetContentsLink(html: string) {
  return html.replace(/href="\/manual\/toc\/?"/g, 'href="/manual/"')
}

function foldHeadingLinks(html: string) {
  return html.replace(
    HEADING_LINK,
    (_whole, level: string, attrs: string, text: string, linkAttrs: string) => {
      // The text now names the link. Its old label would also mask the heading.
      const link = linkAttrs.replace(/\s*aria-label="[^"]*"/, '')
      return (
        `<h${level}${attrs}><a class="manual__heading-link"${link}>${text}` +
        `<span class="manual__hash" aria-hidden="true">#</span></a></h${level}>`
      )
    },
  )
}

const MANUAL_IMAGE = /<img src="\/manual\/images\/([^"]+)"/g

async function sizeImages(html: string) {
  const tags = await Promise.all(
    [...html.matchAll(MANUAL_IMAGE)].map(async ([tag, file], index) => {
      const image = sharp(path.resolve('manual/images', file))
      const { width, height } = await image.metadata()
      return `${tag} width="${width}" height="${height}"${index ? ' loading="lazy"' : ''} decoding="async"`
    }),
  )
  return html.replace(MANUAL_IMAGE, () => tags.shift()!)
}

export function getManualToc() {
  return manualChapters.map(({ slug, title }) => ({ slug, title }))
}

export async function getManualChapter(slug: string) {
  const index = manualChapters.findIndex((c) => c.slug === slug)
  const found = manualChapters[index]
  const chapter = found
    ? {
        ...found,
        html: await sizeImages(
          retargetContentsLink(foldHeadingLinks(found.html)),
        ),
      }
    : null
  const toc = getManualToc()
  return {
    chapter,
    toc,
    prev: toc[index - 1] ?? null,
    next: index >= 0 ? (toc[index + 1] ?? null) : null,
  }
}

export async function getNewsIndex(): Promise<Array<NewsSummary>> {
  return summarize(await loadNews())
}

export async function getNewsPost(slug: string): Promise<NewsPost | null> {
  const posts = await loadNews()
  return posts.find((p) => p.slug === slug) ?? null
}

const pages = pagesJson as Record<string, PortedPage>

export function getPortedPage(path: string): PortedPage | null {
  const page = pages[path]
  return page
    ? {
        ...page,
        title: t(page.title),
        seoTitle: page.seoTitle ? t(page.seoTitle) : undefined,
        description: page.description ? t(page.description) : undefined,
        html: translateHtml(page.html),
      }
    : null
}

export function getPortedSlugs(): Array<string> {
  return Object.keys(pages)
}

const ZERO_STATS: Engagement = { views: 0, copies: 0, hearts: 0 }

type PluginRecord = Omit<CatalogueEntry, 'stats'>

export function getPluginHighlights(): {
  top: Array<CatalogueEntry>
  total: number
} {
  const all = (pluginsJson as { plugins: Array<PluginRecord> }).plugins
  // The catalogue is refreshed from the marketplace on a schedule, and the
  // marketplace delists a plugin whose repository disappears. Skip it here so
  // a delisting never stops the site from deploying.
  const featured = FEATURED_PLUGIN_IDS.flatMap((id) => {
    const plugin = all.find((p) => p.id === id)
    if (!plugin)
      console.warn(`Featured plugin missing from the catalogue: ${id}`)
    return plugin ? [plugin] : []
  })
  const top = featured.map((p) => toCatalogueEntry({ ...p, stats: ZERO_STATS }))
  return { top, total: all.length }
}
