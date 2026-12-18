import { matchesTheme } from './theme-filter'

let watching = false

function isEditable(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return (
    target instanceof HTMLInputElement ||
    target instanceof HTMLTextAreaElement ||
    target instanceof HTMLSelectElement ||
    target.isContentEditable
  )
}

function applyFilter(gallery: HTMLElement) {
  const input = gallery.querySelector<HTMLInputElement>('[data-theme-filter]')
  if (!input) return

  const query = input.value.trim()
  const items = gallery.querySelectorAll<HTMLElement>('[data-theme-item]')
  let visibleCount = 0

  for (const item of items) {
    const haystack = item.dataset.themeMatch ?? ''
    const visible = !query || matchesTheme(haystack, query)
    item.hidden = !visible
    if (visible) visibleCount++
  }

  const total = items.length
  const countEl = gallery.querySelector<HTMLElement>('[data-theme-count]')
  const statusEl = gallery.querySelector<HTMLElement>('[data-theme-status]')
  const emptyEl = gallery.querySelector<HTMLElement>('[data-theme-empty]')
  const emptyTermEl = gallery.querySelector<HTMLElement>(
    '[data-theme-empty-term]',
  )

  const labelPlural = countEl?.dataset.labelPlural ?? 'themes'
  const labelSingular = countEl?.dataset.labelSingular ?? 'theme'
  const countLabel = (n: number) =>
    `${n} ${n === 1 ? labelSingular : labelPlural}`

  if (countEl) {
    countEl.textContent = query ? `${visibleCount}/${total}` : countLabel(total)
  }
  if (statusEl) {
    statusEl.textContent = countLabel(visibleCount)
  }
  if (emptyEl) {
    emptyEl.hidden = visibleCount > 0
  }
  if (emptyTermEl) {
    emptyTermEl.textContent = query
  }
}

export function watchThemeGallery() {
  if (watching) return
  watching = true

  document.addEventListener('input', (event) => {
    const target = event.target
    if (
      !(target instanceof HTMLInputElement) ||
      !target.matches('[data-theme-filter]')
    ) {
      return
    }
    const gallery = target.closest<HTMLElement>('[data-theme-gallery]')
    if (gallery) applyFilter(gallery)
  })

  document.addEventListener('submit', (event) => {
    const target = event.target
    if (
      target instanceof HTMLFormElement &&
      target.closest('[data-theme-gallery]')
    ) {
      event.preventDefault()
    }
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === '/') {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        isEditable(event.target)
      ) {
        return
      }
      const input = document.querySelector<HTMLInputElement>(
        '[data-theme-gallery] [data-theme-filter]',
      )
      if (!input) return
      event.preventDefault()
      input.focus()
      return
    }

    if (event.key === 'Escape') {
      const target = event.target
      if (
        !(target instanceof HTMLInputElement) ||
        !target.matches('[data-theme-filter]')
      ) {
        return
      }
      if (target.value) {
        target.value = ''
        const gallery = target.closest<HTMLElement>('[data-theme-gallery]')
        if (gallery) applyFilter(gallery)
      } else {
        target.blur()
      }
    }
  })

  document.addEventListener('click', (event) => {
    const button =
      event.target instanceof Element
        ? event.target.closest<HTMLElement>('[data-theme-clear]')
        : null
    if (!button) return
    const gallery = button.closest<HTMLElement>('[data-theme-gallery]')
    const input = gallery?.querySelector<HTMLInputElement>(
      '[data-theme-filter]',
    )
    if (!gallery || !input) return
    input.value = ''
    applyFilter(gallery)
    input.focus()
  })
}
