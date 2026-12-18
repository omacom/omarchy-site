export const fold = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

export const authorOf = (repo: string) => {
  try {
    return new URL(repo).pathname.split('/').filter(Boolean)[0] ?? ''
  } catch {
    return ''
  }
}

const compare = new Intl.Collator('en', {
  sensitivity: 'base',
  numeric: true,
}).compare

export const compareThemes = (a: { name: string }, b: { name: string }) =>
  compare(a.name, b.name)

export const matchesTheme = (haystack: string, query: string) =>
  fold(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term))
