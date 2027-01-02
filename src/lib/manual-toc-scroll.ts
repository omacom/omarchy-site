const tocSelector = '[data-manual-toc]'
const viewportSelector = '[data-slot="scroll-area-viewport"]'

// A persisted island can lose its scroll offset when Astro moves it. Read
// the incoming selection before React updates the retained chapter links.
export function watchManualTocScroll() {
  let scrollTop: number | null = null
  let current = -1
  let settled = 0

  const reveal = (viewport: Element, link: Element | null | undefined) => {
    if (!link) return
    const view = viewport.getBoundingClientRect()
    const rect = link.getBoundingClientRect()
    const margin = rect.height
    if (rect.top < view.top + margin)
      viewport.scrollTop -= view.top + margin - rect.top
    else if (rect.bottom > view.bottom - margin)
      viewport.scrollTop += rect.bottom - (view.bottom - margin)
  }

  const onBeforeSwap = (event: Event) => {
    scrollTop =
      document.querySelector(`${tocSelector} ${viewportSelector}`)?.scrollTop ??
      null
    const incoming = (event as Event & { newDocument?: Document }).newDocument
    const links = [...(incoming?.querySelectorAll(`${tocSelector} a`) ?? [])]
    current = links.findIndex((a) => a.getAttribute('aria-current') === 'page')
  }
  const onAfterSwap = () => {
    const toc = document.querySelector<HTMLElement>(tocSelector)
    const viewport = toc?.querySelector(viewportSelector)
    if (toc && viewport) {
      toc.setAttribute('data-settling', '')
      window.clearTimeout(settled)
      settled = window.setTimeout(
        () => toc.removeAttribute('data-settling'),
        900,
      )
      if (scrollTop !== null) viewport.scrollTop = scrollTop
      if (current >= 0)
        reveal(viewport, viewport.querySelectorAll('a')[current])
    }
    scrollTop = null
    current = -1
  }

  document.addEventListener('astro:before-swap', onBeforeSwap)
  document.addEventListener('astro:after-swap', onAfterSwap)
}
