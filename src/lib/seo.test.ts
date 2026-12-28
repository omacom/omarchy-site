import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import { excerptFromHtml, seo, socialImage } from './seo.ts'

test('social cards are stable for equivalent page URLs and vary across posts', () => {
  const path =
    '/news/2026/09/omacom-foundation-raises-another-half-a-million-dollars'
  assert.deepEqual(socialImage(path), socialImage(`${path}/`))
  assert.deepEqual(socialImage(path), socialImage(`${path}/?ref=share#quote`))
  const posts = JSON.parse(
    readFileSync(new URL('../data/news-posts.json', import.meta.url), 'utf8'),
  )
  const cards = new Set(
    posts.map((post: { path: string }) => socialImage(post.path).url),
  )
  assert.ok(cards.size > 1, 'news posts must not all share one card')
})

test('canonical and social URLs use the production site and trailing slash', () => {
  const head = seo({
    title: 'Hotkeys',
    description: 'Keyboard shortcuts',
    path: '/manual/hotkeys',
  })
  assert.equal(head.links[0].href, 'https://omarchy.org/manual/hotkeys/')
  assert.equal(
    head.meta.find((meta) => 'property' in meta && meta.property === 'og:url')
      ?.content,
    'https://omarchy.org/manual/hotkeys/',
  )
})

test('the document head advertises the news RSS feed', () => {
  const layout = readFileSync(
    new URL('../layouts/Base.astro', import.meta.url),
    'utf8',
  )
  const link = layout.match(/<link[^>]*application\/rss\+xml[^>]*>/)?.[0]
  assert.match(link ?? '', /rel="alternate"/)
  assert.match(link ?? '', /\/news\/rss\.xml/)
})

test('excerpts skip short introductions and decode prose as plain text', () => {
  assert.equal(
    excerptFromHtml(
      '<h1>Welcome</h1><p>Introduction</p><p>Omarchy &amp; its community make Linux a welcoming place for people who love their computers.</p>',
    ),
    'Omarchy & its community make Linux a welcoming place for people who love their computers.',
  )
})

test('removing tags cannot concatenate a new script tag', () => {
  const excerpt = excerptFromHtml(
    '<p>Omarchy has a long paragraph for this regression case: <scr<script>ipt>alert(1)</scr<script>ipt> with more text.</p>',
  )
  assert.equal(excerpt.includes('<script'), false)
})
