import { ScrollArea } from '@/components/ui/scroll-area'
import { t } from '@/i18n/site'
import type { getManualToc } from '@/astro/data'

export type Toc = ReturnType<typeof getManualToc>

export const chapterPath = (slug: string) =>
  slug === 'index' ? '/manual/' : `/manual/${slug}/`

export function ManualToc({
  toc,
  activeSlug,
}: {
  toc: Toc
  activeSlug: string
}) {
  return (
    <nav
      aria-label={t('Manual chapters')}
      data-manual-toc
      className="hidden self-start border-e border-border-subtle lg:sticky lg:top-[calc(var(--nav-h)+3rem)] lg:block"
    >
      <ScrollArea className="h-[calc(100dvh-var(--nav-h)-6rem)]" scrollFade>
        <ol className="flex flex-col pe-6">
          {toc.map((entry) => (
            <li key={entry.slug}>
              <a
                href={chapterPath(entry.slug)}
                className="block truncate px-2 py-1.5 aria-[current=page]:bg-surface-2 aria-[current=page]:text-text aria-[current=page]:font-medium text-[13px] leading-snug text-text-secondary transition-colors duration-150 ease-out hover:bg-surface-2 hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                aria-current={entry.slug === activeSlug ? 'page' : undefined}
                title={entry.title}
              >
                {entry.title}
              </a>
            </li>
          ))}
        </ol>
      </ScrollArea>
    </nav>
  )
}
