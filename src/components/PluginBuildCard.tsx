import { t } from '@/i18n/site'

const PUBLISH_URL = 'https://plugins.omarchy.org/publish.html'

/** Closes the featured plugin grid with an empty "add" slot that leads to the
 *  marketplace's Build & Publish page. Deliberately not a PluginCard: no
 *  surface, no thumbnail, just a dashed outline around a plus. */
export function PluginBuildCard() {
  return (
    <a
      href={PUBLISH_URL}
      className="group flex h-full min-h-56 flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border-strong p-6 text-center text-text-muted transition-colors hover:border-brand hover:bg-brand/5 hover:text-brand focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <span
        aria-hidden="true"
        className="flex size-16 items-center justify-center rounded-full border border-current transition-transform group-hover:scale-105"
      >
        <svg viewBox="0 0 24 24" fill="none" className="size-7">
          <path
            d="M12 4.75V19.25M4.75 12H19.25"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="square"
          />
        </svg>
      </span>
      <span className="font-mono text-sm">{t('Build & Publish')}</span>
    </a>
  )
}
