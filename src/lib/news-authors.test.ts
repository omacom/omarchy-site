import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatAuthorList, newsAuthors } from './news-authors.ts'

test('newsAuthors normalizes single-author and multi-author posts', () => {
  assert.deepEqual(
    newsAuthors({ author: 'Alice', authorUrl: 'https://alice.example' }),
    [{ name: 'Alice', url: 'https://alice.example' }],
  )
  assert.deepEqual(newsAuthors({ author: 'Omarchy', authorUrl: null }), [
    { name: 'Omarchy', url: null },
  ])
  assert.deepEqual(
    newsAuthors({
      author: 'Alice and Bob',
      authorUrl: null,
      authors: [
        { name: 'Alice', url: 'https://alice.example' },
        { name: 'Bob', url: null },
      ],
    }),
    [
      { name: 'Alice', url: 'https://alice.example' },
      { name: 'Bob', url: null },
    ],
  )
})

test('formatAuthorList formats single and multi-author lists across locales', () => {
  const alice = { name: 'Alice', url: 'https://alice.example' }
  const bob = { name: 'Bob', url: null }
  const carol = { name: 'Carol', url: 'https://carol.example' }

  const render = (authors: Array<typeof alice | typeof bob>, locale?: string) =>
    formatAuthorList(authors, locale)
      .map((part) =>
        part.type === 'author'
          ? part.author.url
            ? `[${part.author.name}](${part.author.url})`
            : part.author.name
          : part.value,
      )
      .join('')

  assert.equal(render([alice], 'en-US'), '[Alice](https://alice.example)')
  assert.equal(
    render([alice, bob], 'en-US'),
    '[Alice](https://alice.example) and Bob',
  )
  assert.equal(
    render([alice, bob, carol], 'en-US'),
    '[Alice](https://alice.example), Bob, and [Carol](https://carol.example)',
  )
  assert.equal(
    render([alice, bob], 'es-MX'),
    '[Alice](https://alice.example) y Bob',
  )
  assert.equal(
    render([alice, bob], 'pt-PT'),
    '[Alice](https://alice.example) e Bob',
  )
  assert.equal(
    render([alice, bob], 'da-DK'),
    '[Alice](https://alice.example) og Bob',
  )
  assert.equal(
    render([alice, bob], 'ja-JP'),
    '[Alice](https://alice.example)、Bob',
  )
})
