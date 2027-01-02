import { Fragment } from 'react'
import { locale, t } from '@/i18n/site'
import { Link } from '@tanstack/react-router'
import { ArrowLeftIcon, ArrowRightIcon } from '@/components/icons'
import { PageHeading } from '@/components/PageHeading'
import type { NewsPost, NewsSummary } from '@/lib/news'
import { formatAuthorList, newsAuthors } from '@/lib/news-authors'

export function NewsIndexPage({ news }: { news: Array<NewsSummary> }) {
  return (
    <main className="mx-auto max-w-[calc(var(--measure)+3rem)] px-4 py-8 sm:px-6">
      <PageHeading title={t('News')} to="/news/" />

      <ul className="divide-y divide-border-subtle [&>li:first-child>a]:pt-0">
        {news.map((post) => {
          return (
            <li key={post.slug}>
              <Link
                to="/news/$year/$month/$slug/"
                params={{ year: post.year, month: post.month, slug: post.slug }}
                className="group flex flex-col gap-1.5 py-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <time
                  dateTime={post.date}
                  className="font-mono text-xs text-text-muted"
                >
                  {post.dateStr}
                </time>
                <span className="flex items-baseline gap-1.5 font-sans text-lg font-medium text-text transition-colors duration-150 ease-out group-hover:text-brand">
                  {post.title}
                  <ArrowRightIcon className="size-5 shrink-0 self-center text-text-muted transition-[color,translate] duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-brand rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                </span>
                {post.excerpt ? (
                  <span className="text-sm leading-relaxed text-text-secondary [text-wrap:pretty]">
                    {post.excerpt}
                  </span>
                ) : null}
              </Link>
            </li>
          )
        })}
      </ul>
    </main>
  )
}

export function NewsPostPage({ post }: { post: NewsPost }) {
  const authorParts = formatAuthorList(newsAuthors(post), locale.formatLocale)

  return (
    <main className="mx-auto max-w-[calc(var(--measure)+3rem)] px-4 py-8 sm:px-6">
      <PageHeading title={t('News')} as="p" to="/news/" />
      <article>
        <header>
          <p className="font-mono text-xs text-text-muted">
            {t('By')}{' '}
            {authorParts.map((part, index) => {
              if (part.type === 'literal') {
                return <Fragment key={index}>{part.value}</Fragment>
              }
              return part.author.url ? (
                <a
                  key={index}
                  href={part.author.url}
                  rel="author"
                  className="text-text-secondary"
                >
                  {part.author.name}
                </a>
              ) : (
                <span key={index} className="text-text-secondary">
                  {part.author.name}
                </span>
              )
            })}{' '}
            {t('on')} <time dateTime={post.date}>{post.dateStr}</time>
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-text">
            {post.title}
          </h1>
        </header>
        <div
          className="prose mt-8"
          dangerouslySetInnerHTML={{ __html: post.html }}
        />
      </article>

      <Link
        to="/news/"
        className="mt-10 inline-flex items-center gap-1.5 text-sm text-text-secondary transition-colors duration-150 ease-out hover:text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <ArrowLeftIcon className="size-5 rtl:-scale-x-100" />
        {t('All news')}
      </Link>
    </main>
  )
}
