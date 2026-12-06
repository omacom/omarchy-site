import { t } from '@/i18n/site'
import { ArrowRightIcon } from '@/components/icons'

const PUBLISH_URL = 'https://plugins.omarchy.org/publish.html'

/** Closes the featured plugin grid with the marketplace's own Build &
 *  Publish action, in the same frame as a PluginCard so the rows line up. */
export function PluginBuildCard() {
  return (
    <article className="ring-elevation ring-elevation-hover group relative flex flex-col overflow-hidden rounded-xl bg-surface">
      <div
        aria-hidden="true"
        className="relative flex aspect-video w-full items-center justify-center overflow-hidden bg-bg-deep bg-[radial-gradient(var(--color-border-subtle)_1px,transparent_1px)] [background-size:16px_16px]"
      >
        <span className="flex size-14 items-center justify-center border border-dashed border-border-strong bg-bg-deep text-text-muted transition-colors group-hover:border-brand group-hover:text-brand">
          <svg viewBox="0 0 24 24" fill="none" className="size-6">
            <path
              d="M12 4.75V19.25M4.75 12H19.25"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
            />
          </svg>
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <h3 className="text-sm font-medium text-text">
          <a href={PUBLISH_URL} className="focus-visible:outline-none">
            {/* Stretched link: the whole card is the hit area */}
            <span className="absolute inset-0" aria-hidden="true" />
            {t('Build your own')}
          </a>
        </h3>
        <p className="line-clamp-2 text-[13px] leading-relaxed text-text-secondary [text-wrap:pretty]">
          {t('Put your agent on the job, then publish it for everyone.')}
        </p>
        <p className="mt-auto flex items-center gap-1 pt-1.5 font-mono text-xs text-text-muted transition-colors group-hover:text-brand">
          {t('Build & Publish')}
          <ArrowRightIcon className="size-3 rtl:-scale-x-100" />
        </p>
      </div>

      {/* Inset the focus ring to keep it inside the card clip. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl group-has-[a:focus-visible]:-outline-offset-2 group-has-[a:focus-visible]:outline-2 group-has-[a:focus-visible]:outline-ring"
      />
    </article>
  )
}
