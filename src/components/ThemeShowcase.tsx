import { t } from '@/i18n/site'
import { useEffect, useState } from 'react'
import {
  SITE_THEMES,
  previewSrc,
  THEME_EVENT,
  switchTheme,
  readTheme,
} from '@/lib/theme'
import { cn } from '@/lib/utils'

/** The theme the site wears right now, kept current as it changes. Null
 *  until the page is live, since the server cannot know which one the
 *  head script drew. */
function useWornTheme() {
  const [worn, setWorn] = useState<string | null>(null)
  useEffect(() => {
    setWorn(readTheme())
    const onTheme = (event: Event) =>
      setWorn((event as CustomEvent<string>).detail)
    window.addEventListener(THEME_EVENT, onTheme)
    return () => window.removeEventListener(THEME_EVENT, onTheme)
  }, [])
  return worn
}

/** The worn theme's screenshot and its name in the list, by the theme the
 *  head script stamps on <html>, so they don't wait for React. */
const wornStyles = SITE_THEMES.map(
  ({ id }) =>
    `:root[data-theme=${id}] [data-showcase-stage]{background-image:url(${previewSrc(id)})}` +
    `:root[data-theme=${id}] [data-showcase-theme=${id}]{color:var(--t-brand);text-decoration-line:underline}`,
).join('')

/** Fade in each screenshot once it loads, keeping the previous one below. */
function Preview({ id, name }: { id: string; name: string }) {
  const [ready, setReady] = useState(false)
  return (
    <img
      src={previewSrc(id)}
      alt={`${name} on the desktop`}
      width={1200}
      height={675}
      decoding="async"
      onLoad={() => setReady(true)}
      ref={(img) => {
        if (img?.complete) setReady(true)
      }}
      className={cn(
        'img-outlined absolute inset-0 size-full object-cover transition-opacity duration-300 ease-out motion-reduce:transition-none',
        ready ? 'opacity-100' : 'opacity-0',
      )}
    />
  )
}

function Swatch({ id }: { id: string }) {
  return (
    <span
      aria-hidden="true"
      data-theme={id}
      className="inline-flex shrink-0 gap-px bg-(--t-field-bg) p-px"
    >
      <span className="size-[7px] bg-(--t-field-dim)" />
      <span className="size-[7px] bg-(--t-field-mid)" />
      <span className="size-[7px] bg-(--t-field-lit)" />
      <span className="size-[7px] bg-(--t-field-crest)" />
    </span>
  )
}

/** The selected desktop above a compact list of theme alternatives. */
export function ThemeShowcase() {
  const worn = useWornTheme()
  const [shown, setShown] = useState<string[]>([])
  useEffect(() => {
    if (!worn) return
    setShown((list) =>
      list.at(-1) === worn ? list : [...list.slice(-1), worn],
    )
  }, [worn])

  return (
    <div className="mt-6 lg:mt-10">
      <figure className="ring-elevation overflow-hidden rounded-xl bg-bg-deep">
        <style dangerouslySetInnerHTML={{ __html: wornStyles }} />
        <div
          data-showcase-stage
          className="relative aspect-video bg-bg-deep bg-cover bg-center"
        >
          {shown.map((id) => (
            <Preview
              key={id}
              id={id}
              name={SITE_THEMES.find((theme) => theme.id === id)?.name ?? id}
            />
          ))}
        </div>
      </figure>
      <ul
        className="mt-4 flex flex-wrap gap-x-5 gap-y-2.5 font-mono text-sm leading-[23px] lg:mt-6"
        aria-label={t('Choose a theme')}
      >
        {SITE_THEMES.map((theme) => (
          <li key={theme.id}>
            <button
              type="button"
              data-showcase-theme={theme.id}
              aria-pressed={theme.id === worn}
              onClick={() => switchTheme(theme.id)}
              className="flex items-center gap-2 whitespace-nowrap text-text-secondary underline-offset-4 hover:text-text hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <Swatch id={theme.id} />
              {theme.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
