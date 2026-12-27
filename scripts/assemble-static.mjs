#!/usr/bin/env node
import locales from '../src/i18n/locales.json' with { type: 'json' }
import { currentNewsTranslation } from '../src/lib/news-translation.ts'
/** Copy passthrough files and generate redirects in dist/client after the Astro build. */
import { cp, mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { ASSETS_ONLY, createRedirects, WHOLE } from './site-passthrough.mjs'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const SITE = path.resolve(process.env.OMARCHY_SITE_DIR ?? ROOT)
const LANGUAGE = process.env.PUBLIC_SITE_LOCALE || 'en'
if (!Object.hasOwn(locales, LANGUAGE))
  throw new Error(`Unknown site language: ${LANGUAGE}`)
const SITE_URL = locales[LANGUAGE].domain
const CONTENT_LOCALE = locales[LANGUAGE].contentLocale ?? LANGUAGE
const OUT = path.join(
  ROOT,
  LANGUAGE === 'en' ? 'dist/client' : `dist/${LANGUAGE}`,
)

const copied = []
const missing = []

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

for (const rel of WHOLE) {
  const from = path.join(SITE, rel)
  if (!existsSync(from)) {
    missing.push(rel)
    continue
  }
  await cp(from, path.join(OUT, rel), { recursive: true, force: true })
  copied.push(rel)
}

/** Everything under a tree except index.html files. */
async function copyAssets(rel) {
  const from = path.join(SITE, rel)
  if (!existsSync(from)) {
    missing.push(rel)
    return
  }
  let n = 0
  const walk = async (dir) => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        await walk(full)
      } else if (entry.name !== 'index.html') {
        const to = path.join(OUT, path.relative(SITE, full))
        await mkdir(path.dirname(to), { recursive: true })
        await cp(full, to, { force: true })
        n++
      }
    }
  }
  await walk(from)
  copied.push(`${rel} (${n} files, pages left to the app)`)
}

for (const rel of ASSETS_ONLY) await copyAssets(rel)

const { plugins } = JSON.parse(
  await readFile(new URL('../src/data/plugins.json', import.meta.url), 'utf8'),
)
const redirects = createRedirects(plugins)
const redirectDirs = new Set()
for (const [from, to] of Object.entries(redirects)) {
  const canonical = to.startsWith('http') ? to : `${SITE_URL}${to}`
  const file = path.join(OUT, from, 'index.html')
  redirectDirs.add(path.dirname(file))
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(
    file,
    `<!doctype html>
<html lang="${LANGUAGE}">
<head>
<meta charset="utf-8">
<title>Redirecting to ${escapeHtml(to)}</title>
<meta http-equiv="refresh" content="0;url=${escapeHtml(to)}">
<link rel="canonical" href="${escapeHtml(canonical)}">
<meta name="robots" content="noindex">
<script>window.location.replace(${JSON.stringify(to)})</script>
</head>
<body><p>This page moved to <a href="${escapeHtml(to)}">${escapeHtml(to)}</a>.</p></body>
</html>
`,
  )
  copied.push(`${from} -> ${to} (redirect page)`)
}

// The sitemap lists every page the build wrote that names itself as its
// canonical and isn't noindex, which leaves out the 404. The redirects above
// are all noindex, so their folders are skipped. Each page's alternates are
// the ones its own head names, so the sitemap and the page agree on which
// editions have it.
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }
const attributes = (tag) =>
  Object.fromEntries(
    [...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, name, value]) => [
      name,
      value.replace(/&(amp|lt|gt|quot|#39);/g, (_, entity) => ENTITIES[entity]),
    ]),
  )
const sitemapEntries = []
const findPages = async (dir) => {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!redirectDirs.has(full)) await findPages(full)
      continue
    }
    if (!entry.name.endsWith('.html')) continue
    const rel = path.relative(OUT, full).split(path.sep).join('/')
    const url = `${SITE_URL}/${rel.replace(/(^|\/)index\.html$/, '$1')}`
    const head = (await readFile(full, 'utf8')).split('</head>', 1)[0]
    const tags = (head.match(/<(?:link|meta)\b[^>]*>/g) ?? []).map(attributes)
    if (tags.some((t) => t.name === 'robots' && /noindex/.test(t.content)))
      continue
    if (!tags.some((t) => t.rel === 'canonical' && t.href === url)) continue
    const alternates = tags
      .filter((t) => t.rel === 'alternate' && t.hreflang)
      .map(
        (t) =>
          `<xhtml:link rel="alternate" hreflang="${escapeHtml(t.hreflang)}" href="${escapeHtml(t.href)}"/>`,
      )
    sitemapEntries.push(
      `<url><loc>${escapeHtml(url)}</loc>${alternates.join('')}</url>`,
    )
  }
}
await findPages(OUT)
sitemapEntries.sort()

const sitemap = `<?xml version="1.0" encoding="utf-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemapEntries.join('\n')}
</urlset>
`
// The format's limits. Past them the pages need several sitemaps and an index.
if (
  sitemapEntries.length > 50_000 ||
  Buffer.byteLength(sitemap) > 50 * 1024 * 1024
)
  throw new Error('sitemap.xml is over 50,000 URLs or 50 MiB')
await writeFile(path.join(OUT, 'sitemap.xml'), sitemap)
await writeFile(
  path.join(OUT, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
)
copied.push(`sitemap.xml (${sitemapEntries.length} pages), robots.txt`)

// Required entry points must exist; optional assets may be absent in partial checkouts.
for (const must of ['index.html', 'install', 'news/rss.xml', 'CNAME']) {
  if (!existsSync(path.join(OUT, must))) {
    console.error(`assemble: ${must} is missing from ${OUT}`)
    process.exit(1)
  }
}

console.log(`assemble: from ${SITE}`)
for (const c of copied) console.log(`  + ${c}`)
for (const m of missing) console.log(`  ! not in checkout: ${m}`)
const total = (await stat(OUT)).isDirectory() ? 'ok' : 'missing'
console.log(`assemble: ${path.relative(ROOT, OUT)} ${total}`)

// Each language build owns its domain; never ship the English CNAME to Denmark.
await writeFile(path.join(OUT, 'CNAME'), new URL(SITE_URL).hostname + '\n')

if (LANGUAGE !== 'en') {
  const posts = JSON.parse(
    await readFile(path.join(ROOT, 'src/data/news-posts.json'), 'utf8'),
  )
  const translations =
    CONTENT_LOCALE === 'en'
      ? Object.fromEntries(
          posts.map((post) => [post.slug, { title: post.title }]),
        )
      : JSON.parse(
          await readFile(
            path.join(ROOT, `src/i18n/${CONTENT_LOCALE}/news.json`),
            'utf8',
          ).catch((error) => {
            if (error.code === 'ENOENT') return '{}'
            throw error
          }),
        )
  const messages = JSON.parse(
    await readFile(
      path.join(ROOT, `src/i18n/messages/${CONTENT_LOCALE}.json`),
      'utf8',
    ),
  )
  const feedTitle = messages['News'] || 'News'
  const feedDescription =
    messages[
      'Announcements, releases, and other news from the Omarchy project.'
    ] || feedTitle
  const items = await Promise.all(
    posts.map(async (post) => {
      const translatedBody =
        CONTENT_LOCALE === 'en'
          ? post.html
          : await readFile(
              path.join(
                ROOT,
                `src/i18n/${CONTENT_LOCALE}/news`,
                `${post.slug}.html`,
              ),
              'utf8',
            ).catch((error) => {
              if (error.code === 'ENOENT') return undefined
              throw error
            })
      const current = currentNewsTranslation(
        post,
        translations[post.slug],
        translatedBody,
      )
      const rawBody = current ? translatedBody : post.html
      const title = current ? translations[post.slug].title : post.title
      const body = rawBody.replace(
        /(href|src)="(\/[^" ]*)"/g,
        (_, attribute, href) => {
          const domain =
            !locales[LANGUAGE].manual && /^\/manual(?:[/?#]|$)/.test(href)
              ? locales.en.domain
              : SITE_URL
          return `${attribute}="${domain}${href}"`
        },
      )
      const url = `${SITE_URL}${post.path}`
      return `<item><title>${escapeHtml(title)}</title><link>${escapeHtml(url)}</link><guid isPermaLink="true">${escapeHtml(url)}</guid><pubDate>${new Date(post.date).toUTCString()}</pubDate><description>${escapeHtml(body)}</description></item>`
    }),
  )
  await writeFile(
    path.join(OUT, 'news/rss.xml'),
    `<?xml version="1.0" encoding="utf-8"?><rss version="2.0"><channel><title>Omarchy – ${escapeHtml(feedTitle)}</title><link>${SITE_URL}/news/</link><description>${escapeHtml(feedDescription)}</description><language>${LANGUAGE}</language>${items.join('')}</channel></rss>`,
  )
}
