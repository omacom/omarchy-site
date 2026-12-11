import { t } from '@/i18n/site'
import { PageHeading } from '@/components/PageHeading'
import { authorOf, compareThemes, fold } from '@/lib/theme-filter'
import themes from '@/data/themes.json'

const entries = themes
  .map((theme) => {
    const author = authorOf(theme.repo)
    return { ...theme, author, match: fold(`${theme.name} ${author}`) }
  })
  .sort(compareThemes)

export function ThemesPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <section data-theme-gallery>
        <PageHeading title={t('Community themes')}>
          <div className="mx-auto mt-6 max-w-xl text-center">
            <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs text-text-secondary sm:text-sm">
              <span>{t('Make it yours:')}</span>
              <span className="inline-flex items-center gap-2 font-mono text-text">
                <span>Install</span>
                <span aria-hidden="true" className="text-text-muted">
                  →
                </span>
                <span className="sr-only">{t('then')}</span>
                <span>Style</span>
                <span aria-hidden="true" className="text-text-muted">
                  →
                </span>
                <span className="sr-only">{t('then')}</span>
                <span>Themes</span>
              </span>
            </p>
            <a
              href="https://github.com/omacom/omarchy-site#adding-your-theme"
              className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-xs text-text-secondary underline decoration-border-strong underline-offset-4 transition-colors hover:text-brand hover:decoration-brand sm:text-sm"
            >
              {t('Share your theme')}
              <span aria-hidden="true">↗</span>
            </a>

            <form
              role="search"
              aria-label={t('Filter themes')}
              onSubmit={(e) => e.preventDefault()}
              className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 font-mono text-xs text-text-secondary sm:text-sm"
            >
              <label htmlFor="theme-filter" className="sr-only">
                {t('Search themes by name or author')}
              </label>

              <span aria-hidden="true" className="text-text-muted">
                /
              </span>

              <input
                id="theme-filter"
                data-theme-filter
                type="search"
                placeholder={`${t('Filter by name or author')}…`}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="search"
                aria-controls="theme-grid"
                className="w-[13rem] max-w-[70vw] bg-transparent text-center font-mono text-xs text-text placeholder:text-text-muted pointer-coarse:text-base sm:w-[17rem] sm:text-sm [&::-webkit-search-cancel-button]:hidden"
              />

              <span
                data-theme-count
                data-label-plural={t('themes')}
                data-label-singular={t('theme')}
                className="min-w-[5.5rem] text-start tabular-nums text-text-muted"
              >
                {entries.length}{' '}
                {entries.length === 1 ? t('theme') : t('themes')}
              </span>
            </form>

            <div role="status" className="sr-only" data-theme-status>
              {entries.length} {entries.length === 1 ? t('theme') : t('themes')}
            </div>
          </div>
        </PageHeading>

        <ul
          id="theme-grid"
          className="grid gap-x-4 gap-y-7 sm:grid-cols-2 lg:grid-cols-3"
        >
          {entries.map((theme) => (
            <li key={theme.repo} data-theme-item data-theme-match={theme.match}>
              <a
                href={theme.repo}
                aria-label={`${theme.name} theme by ${theme.author}`}
                title={theme.author}
                className="group block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <img
                  src={theme.image}
                  alt={`${theme.name} theme screenshot`}
                  width={1200}
                  height={675}
                  loading="lazy"
                  decoding="async"
                  className="img-outlined aspect-video w-full rounded-lg bg-bg-deep object-cover"
                />
                <span className="mt-2.5 block font-mono text-[13px] text-text-secondary transition-colors duration-150 ease-out group-hover:text-text">
                  {theme.name}
                </span>
              </a>
            </li>
          ))}
        </ul>

        <div
          data-theme-empty
          hidden
          className="mx-auto mt-10 max-w-md text-center"
        >
          <p className="font-mono text-xs text-text-secondary sm:text-sm">
            {t('Nothing matches')}{' '}
            <span className="text-text" data-theme-empty-term />
          </p>
          <button
            type="button"
            data-theme-clear
            className="mt-2 inline-flex min-h-10 items-center gap-1.5 text-xs text-text-secondary underline decoration-border-strong underline-offset-4 transition-colors hover:text-brand hover:decoration-brand sm:text-sm"
          >
            {t('Clear filter')}
          </button>
        </div>
      </section>
    </main>
  )
}
