import { searchable } from '../i18n/site.ts'
import type { SearchEntry } from '@/astro/search-index'

/**
 * Ranking and snippets for the site-wide search. The index itself is built on
 * the server (see getSearchIndex) and fetched once when the palette opens;
 * everything here runs against it in memory, so a query is a pass over an
 * array with nothing to debounce and no request to fall out of order.
 */

/** Asks the mounted palette to open: the navbar button, a shortcut, a link. */
export const OPEN_SEARCH_EVENT = 'omarchy-open-search'

export type SearchHit = SearchEntry & {
  score: number
  /** The matched run of text, split so the UI can mark it without any HTML. */
  snippet: { before: string; match: string; after: string } | null
}

/** Folding the index takes longer than searching it, so each text is folded
 * once and not at every key. */
const once = (fold: (text: string) => string) => {
  const done = new Map<string, string>()
  return (text: string) => {
    if (!done.has(text)) done.set(text, fold(text))
    return done.get(text)!
  }
}
const plain = once(searchable)
const exact = once((text) => text.normalize().toLowerCase())

/** Accents and vowel signs count in the words they're typed in: "ecran" finds
 * écran, but "cứng" doesn't bring up every "cung". */
export const searchTerms = (query: string) =>
  query
    .split(/\s+/)
    .map((word) => {
      const fold = /\p{M}/u.test(word.normalize('NFD')) ? exact : plain
      return { fold, term: fold(word).trim() }
    })
    .filter(({ term }) => term)

/** Translate a match in folded text back to the original UTF-16 offsets.
 * A combining mark can disappear and a ligature can expand to several letters. */
export function matchRange(
  text: string,
  folded: string,
  at: number,
  length: number,
  fold: (text: string) => string,
) {
  const end = at + length
  if (text.length === folded.length && !/\p{M}/u.test(text)) return [at, end]
  let offset = 0
  let start = -1
  for (const part of text.matchAll(/\P{M}\p{M}*/gu)) {
    offset += fold(part[0]).length
    if (start < 0 && offset > at) start = part.index
    if (offset >= end) return [start, part.index + part[0].length]
  }
  return [at, end]
}

/** ~70 characters of context either side of the first term that matched. */
function snippetAround(text: string, at: number, length: number) {
  const from = Math.max(0, at - 70)
  const to = Math.min(text.length, at + length + 70)
  return {
    before: (from > 0 ? '…' : '') + text.slice(from, at),
    match: text.slice(at, at + length),
    after: text.slice(at + length, to) + (to < text.length ? '…' : ''),
  }
}

/**
 * Every term has to appear somewhere in an entry for it to be a hit, and
 * where it appears is what ranks it: a word in a title beats one in a
 * heading, which beats one buried in the prose.
 */
export function searchAll(
  index: SearchEntry[],
  query: string,
  limit = 12,
): SearchHit[] {
  const terms = searchTerms(query)
  if (terms.length === 0) return []

  const hits: SearchHit[] = []
  for (const entry of index) {
    let score = 0
    let snippet: SearchHit['snippet'] = null
    let matchedAll = true

    for (const { fold, term } of terms) {
      const title = fold(entry.title)
      const heading = entry.kind === 'manual' ? fold(entry.heading ?? '') : ''
      const text = fold(entry.text)
      const inTitle = title.includes(term)
      const inHeading = heading.includes(term)
      const at = text.indexOf(term)
      if (!inTitle && !inHeading && at < 0) {
        matchedAll = false
        break
      }
      if (inTitle) score += title.startsWith(term) ? 14 : 9
      if (inHeading) score += heading.startsWith(term) ? 8 : 6
      if (at >= 0) {
        score += 1
        // Only prose carries a snippet worth showing.
        if (!snippet) {
          const [start, end] = matchRange(
            entry.text,
            text,
            at,
            term.length,
            fold,
          )
          snippet = snippetAround(entry.text, start, end - start)
        }
      }
    }
    if (!matchedAll) continue

    // A section headed by the thing you searched for beats a chapter that
    // merely mentions it, but a chapter's opening still outranks its footnotes.
    if (entry.kind === 'manual' && !entry.heading) score += 1
    if (entry.kind === 'manual') score += 1

    hits.push({ ...entry, score, snippet })
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, limit)
}

/** What each kind is called in a result row. */
export const KIND_LABEL: Record<SearchEntry['kind'], string> = {
  manual: 'Manual',
  news: 'News',
}
