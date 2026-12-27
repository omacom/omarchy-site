import { PROSE } from '../lib/prose'
import { localizedHref, contentLocale, t } from './site'
import { date } from './format'
import {
  currentNewsTranslation,
  type NewsTranslation,
} from '../lib/news-translation'
import { excerptFromHtml } from '../lib/seo'
import type { NewsPost } from '../lib/news'

// Globs allow a translation to be missing and pick it up when it's added.
const metadata = import.meta.glob<Record<string, NewsTranslation>>(
  '@locale/news.json',
  { import: 'default', eager: true },
)
const newsMeta = Object.values(metadata)[0] ?? {}
const newsHtml = import.meta.glob<string>('@locale/news/*.html', {
  query: '?raw',
  import: 'default',
  eager: true,
})

export function translateNews(post: NewsPost): NewsPost {
  if (contentLocale === 'en')
    return {
      ...post,
      html: localizeLinks(post.html),
      dateStr: date('longDate', new Date(post.date)),
    }
  const meta = newsMeta[post.slug]
  const html = newsHtml[`/src/i18n/${contentLocale}/news/${post.slug}.html`]
  if (!currentNewsTranslation(post, meta, html))
    return {
      ...post,
      html: `<div lang="en" dir="ltr">${localizeLinks(post.html)}</div>`,
      dateStr: date('longDate', new Date(post.date)),
    }
  return {
    ...post,
    title: meta.title,
    html: localizeLinks(html),
    excerpt: excerptFromHtml(html),
    dateStr: date('longDate', new Date(post.date)),
  }
}

const blockCatalogues = import.meta.glob<Record<string, string>>(
  '@locale/blocks.json',
  { import: 'default', eager: true },
)
const blocks = Object.values(blockCatalogues)[0] ?? {}

/** Translate authored prose blocks without copying live donor lists or asset markup. */
export function translateHtml(html: string): string {
  if (contentLocale === 'en') return localizeLinks(html)
  const translated = html.replace(
    PROSE,
    (whole, tag: string, attrs: string, inner: string) => {
      const replacement = blocks[inner]
      return replacement ? `<${tag}${attrs}>${replacement}</${tag}>` : whole
    },
  )
  return localizeLinks(translated).replace(
    />([^<>]+)</g,
    (whole, text: string) => {
      const value = t(text.trim())
      return value === text.trim()
        ? whole
        : `>${text.match(/^\s*/)?.[0] ?? ''}${value}${text.match(/\s*$/)?.[0] ?? ''}<`
    },
  )
}

function localizeLinks(html: string): string {
  return html.replace(
    /href="(\/manual[^" ]*)"/g,
    (_, href: string) => `href="${localizedHref(href)}"`,
  )
}
