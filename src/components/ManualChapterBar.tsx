import { useEffect, useRef } from 'react'
import { ChevronDownIcon } from '@/components/icons'
import { chapterPath, type Toc } from '@/components/ManualLayout'
import { t } from '@/i18n/site'

const numbered = (index: number) => String(index + 1).padStart(2, '0')

export function ManualChapterBar({
  toc,
  activeSlug,
}: {
  toc: Toc
  activeSlug: string
}) {
  const at = toc.findIndex((entry) => entry.slug === activeSlug)
  const root = useRef<HTMLDetailsElement>(null)
  const track = useRef<HTMLDivElement>(null)

  // The bar leaves and returns with the page, as a phone browser's own bars
  // do. Moved from the scroll event it would lag behind a finger, so the
  // browser moves it: a sticky bar can't leave its box, and only turning
  // around changes where that box ends. A negative margin keeps the chapter
  // in place. Safari resizes its window mid-scroll, so the bar's place is
  // never measured from the window's bottom.
  useEffect(() => {
    const bar = root.current
    const box = track.current
    const column = box?.closest('[data-manual-content]')
    if (!bar || !box || !column) return
    let held: number | null = null
    let home = 0
    let navH = 0
    let height = 0
    let gap = 0
    const measure = () => {
      home = column.getBoundingClientRect().top + window.scrollY
      navH = parseFloat(getComputedStyle(bar).top)
      height = bar.offsetHeight
      gap = parseFloat(getComputedStyle(bar).marginBottom)
    }
    // Safari's bounce at either end of the page isn't a turn.
    const scrollY = () =>
      Math.min(
        Math.max(window.scrollY, 0),
        document.documentElement.scrollHeight - window.innerHeight,
      )

    const stick = () => {
      held = null
      box.style.display = ''
      box.style.height = ''
      box.style.marginBottom = ''
    }
    const hold = (at: number) => {
      // At or above its own place, held and stuck are the same.
      if (at <= home) return stick()
      held = at
      const tall = at + height + gap - home
      box.style.display = 'block'
      box.style.height = `${tall}px`
      box.style.marginBottom = `${height + gap - tall}px`
    }

    let last = scrollY()
    const onScroll = () => {
      const y = scrollY()
      const moved = y - last
      last = y
      if (!moved || !height) return
      if (bar.open || bar.matches(':has(:focus-visible)')) return stick()
      if (moved > 0) {
        // Going down from under the navbar: let go of it where it is.
        if (held === null || held - y >= navH) hold(y + navH)
      } else if (held !== null && held < y + navH - height) {
        // Coming back up from further down than it is: wait just above
        // the window's edge, under the navbar.
        hold(y + navH - height)
      }
    }
    const onResize = () => {
      const at = held
      stick()
      measure()
      if (at !== null && height) hold(at)
    }

    const sync = () => {
      if (!bar.open) return
      stick()
      const item = bar.querySelector<HTMLElement>('[aria-current]')
      const list = bar.querySelector('ol')
      if (item && list) list.scrollTop = item.offsetTop - item.offsetHeight
    }
    const away = (event: PointerEvent) => {
      if (bar.open && !bar.contains(event.target as Node)) bar.open = false
    }
    const escape = (event: KeyboardEvent) => {
      if (!bar.open || event.key !== 'Escape') return
      bar.open = false
      bar.querySelector('summary')?.focus()
    }

    measure()
    sync()
    const sizes = new ResizeObserver(onResize)
    sizes.observe(column)
    bar.addEventListener('toggle', sync)
    bar.addEventListener('focusin', stick)
    document.addEventListener('pointerdown', away)
    document.addEventListener('keydown', escape)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      sizes.disconnect()
      bar.removeEventListener('toggle', sync)
      bar.removeEventListener('focusin', stick)
      document.removeEventListener('pointerdown', away)
      document.removeEventListener('keydown', escape)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div ref={track} className="contents">
      <details
        ref={root}
        data-manual-chapter-bar
        suppressHydrationWarning
        className="group sticky top-(--nav-h) z-[calc(var(--z-nav)-1)] -mx-4 mb-8 sm:-mx-6 lg:hidden"
      >
        <summary className="flex h-14 w-full cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden gap-3 border-b border-border-subtle bg-[color-mix(in_srgb,var(--color-bg)_90%,transparent)] px-4 text-start backdrop-blur-md focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:px-6">
          <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-text">
            {toc[at].title}
          </span>
          <span
            dir="ltr"
            className="shrink-0 font-mono text-[11px] text-text-muted tabular-nums"
          >
            {numbered(at)}/{toc.length}
          </span>
          <ChevronDownIcon className="me-2 size-4 shrink-0 text-text-muted transition-transform duration-200 ease-out group-open:rotate-180 motion-reduce:transition-none" />
        </summary>

        <nav
          aria-label={t('Manual chapters')}
          className="absolute inset-x-0 top-full border-b border-border-subtle bg-bg shadow-xl"
        >
          <ol className="scroll-accent max-h-[min(60dvh,28rem)] overflow-y-auto overscroll-contain py-2">
            {toc.map((entry, index) => (
              <li key={entry.slug}>
                <a
                  href={chapterPath(entry.slug)}
                  aria-current={index === at ? 'page' : undefined}
                  onClick={() => {
                    if (root.current) root.current.open = false
                  }}
                  className={`flex min-h-11 items-baseline gap-4 px-4 py-3 font-mono text-[13px] leading-snug sm:px-6 ${
                    index === at
                      ? 'text-brand'
                      : 'text-text-secondary active:text-text'
                  }`}
                >
                  <span
                    className={`w-5 shrink-0 tabular-nums ${index === at ? '' : 'text-text-muted'}`}
                  >
                    {numbered(index)}
                  </span>
                  {entry.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </details>
    </div>
  )
}
