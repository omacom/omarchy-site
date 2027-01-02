import assert from 'node:assert/strict'
import { test } from 'node:test'
import { searchAll } from './search.ts'

test('search folds titles, headings, prose and queries the same way', () => {
  const manual = {
    kind: 'manual',
    title: 'Écran',
    heading: 'Système',
    slug: 'chapter',
    hash: 'section',
    text: 'İkincisini bölüşsünler.',
  } as const
  const news = {
    kind: 'news',
    year: '2026',
    month: '12',
    title: 'Crème Brûlée',
    slug: 'creme',
    meta: '',
    text: '',
  } as const
  assert.equal(searchAll([news], 'creme')[0].title, news.title)
  assert.equal(
    searchAll([manual], 'ecran système bolussunler')[0].snippet?.match,
    'bölüşsünler',
  )
  assert.equal(
    searchAll([manual], 'ikincisini')[0].snippet?.match,
    'İkincisini',
  )
  assert.deepEqual(searchAll([manual], '  '), [])
  assert.deepEqual(searchAll([manual], '\u0301'), [])
})

test('typed accents and vowel signs have to match', () => {
  const post = (text: string) =>
    ({
      kind: 'news',
      title: 'Post',
      slug: 'post',
      year: '2026',
      month: '12',
      meta: '',
      text,
    }) as const
  const find = (text: string, query: string) =>
    searchAll([post(text)], query).length
  assert.equal(find('cung cấp', 'cứng'), 0)
  assert.equal(find('ổ cứng', 'cứng'), 1)
  assert.equal(find('तल', 'टूल'), 0)
  assert.equal(find('तेल', 'तल'), 1)
})

test('a highlight spans the original letters and combining marks', () => {
  const post = {
    kind: 'news',
    title: 'Post',
    slug: 'post',
    year: '2026',
    month: '12',
    meta: '',
    text: 'ﬃ — cafe\u0301!',
  } as const
  assert.equal(searchAll([post], 'café')[0].snippet?.match, 'cafe\u0301')
  assert.equal(searchAll([post], 'ff')[0].snippet?.match, 'ﬃ')
})
