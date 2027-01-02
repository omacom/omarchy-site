import { Popover } from '@base-ui/react/popover'
import { Fragment, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { GlobeIcon } from '@/components/icons/GlobeIcon'
import { ChevronUpIcon, SearchIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { flag, language, locale, t } from '@/i18n/site'
import { languageMenuCopy, localeHref } from '@/lib/menu'
import {
  flattenSections,
  moveActive,
  scriptName,
  switcherSections,
} from '@/lib/language-switcher'

const menuFont = { fontFamily: "'Geist Names', var(--font-sans), system-ui" }

/** The page's own query and hash, for the links to carry along. */
const suffixNow = () => window.location.search + window.location.hash

/**
 * Every edition by its own name, with a field on top that finds one among a
 * hundred by that name, its English name or its code. The field is a combobox
 * over the list, so the arrows move a cursor down the rows while typing
 * continues, and Enter goes where the cursor is; the rows are still real links
 * for Tab and the pointer. It's drawn in cells of 11px, the hero's: rows are
 * four tall, and the names, headings and search text share a column.
 */
function LanguageList({
  path,
  suffix,
  input,
}: {
  path: string
  suffix: string
  input: RefObject<HTMLInputElement | null>
}) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const id = useId()
  const listId = `${id}-list`
  const optionId = (code: string) => `${id}-${code}`

  const sections = useMemo(() => switcherSections(query), [query])
  const rows = useMemo(() => flattenSections(sections), [sections])
  const indexOf = useMemo(
    () => new Map(rows.map(([code], at) => [code, at])),
    [rows],
  )
  const activeCode = rows[active]?.[0]

  useEffect(() => setActive(0), [query])

  // Keep the cursor's row in view as the arrows move it past the edge.
  useEffect(() => {
    if (!activeCode) return
    document
      .getElementById(`${id}-${activeCode}`)
      ?.querySelector('a')
      ?.scrollIntoView({ block: 'nearest' })
  }, [activeCode, id])

  const hrefFor = (code: string) => localeHref(code, path, suffix)

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    // Home and End belong to the caret once there is text to move it through.
    if ((event.key === 'Home' || event.key === 'End') && query) return
    const moved = moveActive(active, rows.length, event.key)
    if (moved !== null) {
      event.preventDefault()
      setActive(moved)
      return
    }
    if (event.key === 'Enter') {
      if (!activeCode) return
      event.preventDefault()
      window.location.assign(hrefFor(activeCode))
      return
    }
    // Esc drops the query first and the popup second, so a mistyped filter
    // costs one key rather than reopening the switcher.
    if (event.key === 'Escape' && query) {
      event.preventDefault()
      event.stopPropagation()
      setQuery('')
    }
  }

  return (
    <>
      <div className="flex h-11 shrink-0 items-center gap-2.75 border-b border-border-subtle px-2.75 noscript:hidden">
        <span className="flex size-5.5 shrink-0 items-center justify-center">
          <SearchIcon className="size-4.5 text-text-muted" />
        </span>
        <input
          ref={input}
          type="search"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={activeCode ? optionId(activeCode) : undefined}
          aria-autocomplete="list"
          aria-label={languageMenuCopy.search}
          dir="auto"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder={languageMenuCopy.search}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          className="min-w-0 flex-1 bg-transparent text-sm text-text outline-none placeholder:text-text-muted pointer-coarse:text-base [&::-webkit-search-cancel-button]:hidden"
        />
      </div>

      <div className="sr-only" aria-live="polite">
        {query.trim()
          ? rows.length === 0
            ? languageMenuCopy.none
            : `${rows.length} ${rows.length === 1 ? 'result' : 'results'}`
          : ''}
      </div>

      {/* The bar shows for as long as the menu does, beside the rows. */}
      <ScrollArea className="[&>[data-slot=scroll-area-scrollbar]]:opacity-100">
        <nav aria-label={t('Language')}>
          {rows.length === 0 ? (
            <p className="py-5.5 ps-11 pe-2.75 text-sm text-text-muted">
              {languageMenuCopy.none}
            </p>
          ) : (
            <ul
              id={listId}
              role="listbox"
              aria-label={t('Language')}
              className="[[data-has-overflow-y]_&]:me-1.5"
            >
              {sections.map((section) => {
                const heading =
                  section.kind === 'current'
                    ? languageMenuCopy.current
                    : section.kind === 'script'
                      ? scriptName(section.script!)
                      : null
                return (
                  <Fragment key={section.script ?? section.kind}>
                    {heading ? (
                      <li
                        role="presentation"
                        // Safari names some scripts its own way.
                        suppressHydrationWarning
                        className="flex h-8.25 items-end ps-11 pe-2.75 pb-1 text-[11px] text-text-muted"
                      >
                        {heading}
                      </li>
                    ) : null}
                    {section.rows.map(([code, entry]) => {
                      const at = indexOf.get(code)!
                      return (
                        <li
                          key={code}
                          id={optionId(code)}
                          role="option"
                          aria-selected={at === active}
                          onPointerMove={() => setActive(at)}
                          className={
                            at === active
                              ? 'bg-[color-mix(in_srgb,var(--color-text)_8%,transparent)] text-brand'
                              : undefined
                          }
                        >
                          <a
                            href={hrefFor(code)}
                            hrefLang={code}
                            lang={code}
                            aria-current={
                              code === language ? 'true' : undefined
                            }
                            className="flex h-11 items-center gap-2.75 px-2.75 text-sm focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring aria-current:bg-surface-2"
                          >
                            <span
                              aria-hidden="true"
                              className="flex size-5.5 shrink-0 items-center justify-center text-[19px] leading-none"
                            >
                              {flag(entry.domain, entry.flag)}
                            </span>
                            <span className="min-w-0 flex-1 truncate">
                              <bdi>{entry.name}</bdi>
                            </span>
                          </a>
                        </li>
                      )
                    })}
                  </Fragment>
                )
              })}
            </ul>
          )}
        </nav>
      </ScrollArea>
    </>
  )
}

/** On a touch screen the field waits for a tap, as focus would raise the
 *  keyboard over the list. */
const typesHere = () => window.matchMedia('(pointer: fine)').matches

/** The globe in the header. */
export function LanguageSwitcher({ path }: { path: string }) {
  const [suffix, setSuffix] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const popup = useRef<HTMLDivElement>(null)

  return (
    <Popover.Root onOpenChange={(open) => open && setSuffix(suffixNow())}>
      <Popover.Trigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={`${t('Language')}: ${locale.name}`}
            data-nav-glyph
            className="relative h-8 w-8 text-text-secondary transition-[background-color,transform] hover:text-text before:absolute before:-inset-1 lg:h-[calc(var(--pxr)*3)] lg:w-[calc(var(--pxr)*3)]"
          />
        }
      >
        <GlobeIcon className="size-5" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="end"
          // Down to the bar's bottom edge (h-14).
          sideOffset={({ anchor }) => (56 - anchor.height) / 2}
          collisionPadding={16}
          // Pinned to the window, as the bar is.
          positionMethod="fixed"
          // As the header, so it ends at the globe right to left too.
          dir="ltr"
          className="z-[100]"
        >
          {/* The list scrolls inside the same ScrollArea the manual's chapter
              list uses, so the bar is the site's thin one rather than the
              browser's. The popup is a column of a set height, which the
              area needs to know how far it may scroll. The positioner's
              available height has a fallback so the height never resolves
              to nothing before the variable is set. The popup reads in the
              sans stack, so a name in a script the brand faces do not carry
              falls to a proportional system face rather than the generic
              monospace one. */}
          <Popover.Popup
            ref={popup}
            initialFocus={() => (typesHere() ? input.current : popup.current)}
            dir={locale.direction}
            style={menuFont}
            className="flex h-[round(down,min(70svh,var(--available-height,70svh)),44px)] w-66 flex-col border border-border-subtle bg-bg text-text shadow-xl outline-none"
          >
            {/* Points at the globe, as the tooltips do. */}
            <Popover.Arrow className="-top-1.5 size-2.5 rotate-45 border-t border-l border-border-subtle bg-bg" />
            <Popover.Title className="sr-only">{t('Language')}</Popover.Title>
            <LanguageList path={path} suffix={suffix} input={input} />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

/**
 * The current language in the footer, with the same list above it. A native
 * popover, so every edition's link is in the page and it opens without
 * JavaScript too. scripts/verify-locales.py reads its nav: one anchor per
 * reachable locale, lang matching hreflang, one aria-current.
 */
export function FooterLanguages({ path }: { path: string }) {
  const [suffix, setSuffix] = useState('')
  /** Counts the times it was closed: each opening starts with a new search. */
  const [closed, setClosed] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={`${t('Language')}: ${locale.name}`}
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 whitespace-nowrap text-text-secondary transition-colors duration-150 ease-out [anchor-name:--footer-language] hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <GlobeIcon className="size-4" />
        <bdi>{locale.name}</bdi>
        <ChevronUpIcon className="size-3.5" />
      </button>
      <div
        id={id}
        popover="auto"
        data-no-stamp
        onToggle={(event) => {
          if (event.newState === 'closed') return setClosed((n) => n + 1)
          setSuffix(suffixNow())
          if (typesHere()) input.current?.focus()
        }}
        style={menuFont}
        // Centered where a browser can't place it by the button.
        className="start-[clamp(1rem,anchor(start),100%-17.5rem)] bottom-[max(1rem,anchor(top)+0.5rem)] m-auto h-[round(down,min(70svh,100svh-10rem),44px)] w-66 flex-col overflow-hidden border border-border-subtle bg-bg text-text shadow-xl [position-anchor:--footer-language] open:flex supports-[top:anchor(top)]:end-auto supports-[top:anchor(top)]:top-auto supports-[top:anchor(top)]:m-0"
      >
        <LanguageList key={closed} path={path} suffix={suffix} input={input} />
      </div>
    </>
  )
}
