import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { cn } from '@/lib/utils'
import { PageWordmark } from '@/components/PageWordmark'

export function PageHeading({
  title,
  brand = 'omarchy',
  as: Title = 'h1',
  to,
  className,
  children,
}: {
  title: string
  brand?: 'omarchy' | 'oma'
  as?: 'h1' | 'p'
  to?: string
  className?: string
  children?: ReactNode
}) {
  const head = (
    <>
      <PageWordmark brand={brand} />
      <Title
        className={cn(
          'page-subtitle text-center text-xs font-medium tracking-[0.18em] text-brand uppercase sm:text-sm',
          to &&
            'mx-auto w-fit underline decoration-transparent underline-offset-4 transition-[text-decoration-color] duration-150 ease-out group-hover:decoration-current',
        )}
      >
        {title}
      </Title>
    </>
  )
  return (
    <header className={cn('pb-8 sm:pb-10', className)}>
      {to ? (
        <Link
          to={to}
          className="group pointer-events-none block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [&>*]:pointer-events-auto"
        >
          {head}
        </Link>
      ) : (
        head
      )}
      {children}
    </header>
  )
}
