export type NewsAuthor = {
  name: string
  url: string | null
}

export type AuthorListPart =
  { type: 'author'; author: NewsAuthor } | { type: 'literal'; value: string }

export function newsAuthors(post: {
  author: string
  authorUrl: string | null
  authors?: Array<NewsAuthor>
}): Array<NewsAuthor> {
  if (post.authors?.length) return post.authors
  return [{ name: post.author, url: post.authorUrl }]
}

export function formatAuthorList(
  authors: Array<NewsAuthor>,
  formatLocale = 'en-US',
): Array<AuthorListPart> {
  if (authors.length <= 1) {
    return authors.map((author) => ({ type: 'author', author }))
  }
  const formatter = new Intl.ListFormat(formatLocale, {
    style: 'long',
    type: 'conjunction',
  })
  let index = 0
  return formatter
    .formatToParts(authors.map((author) => author.name))
    .map((part) =>
      part.type === 'element'
        ? { type: 'author', author: authors[index++] }
        : { type: 'literal', value: part.value },
    )
}
