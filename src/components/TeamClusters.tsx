import { t, tCountries } from '@/i18n/site'
import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { ArrowUpRightIcon } from '@/components/icons'
import teams from '@/data/teams.json'
import { cn } from '@/lib/utils'

/** Faces shown per cluster before the rest fold into a "+N" that leads to
 *  the teams page, so a cluster stays one hand wide however the team grows.
 *  A lone overflow is shown as a face instead: "+1" takes the same room. */
const MAX_FACES = 8

export function TeamClusters({
  groups = teams,
  maxFaces = MAX_FACES,
  className,
}: {
  groups?: Array<
    Pick<(typeof teams)[number], 'id' | 'name' | 'description' | 'members'>
  >
  maxFaces?: number
  className?: string
} = {}) {
  /** The cluster fanned out by its name. */
  const [open, setOpen] = useState<string | null>(null)
  /** Keys include the team, as one person can be on several. Keep the last
   *  name to fade out when leaving the row or moving onto its +N bubble. */
  const [{ lifted, last }, setFace] = useState({ lifted: '', last: '' })
  const lift = (key: string) =>
    setFace(({ last }) => ({
      lifted: key,
      last: key.endsWith('/+') ? last : key,
    }))
  const letGo = () => setFace(({ last }) => ({ lifted: '', last }))
  const root = useRef<HTMLUListElement>(null)

  useEffect(() => {
    if (!open && !lifted) return
    const away = (event: PointerEvent) => {
      if (root.current?.contains(event.target as Node)) return
      setOpen(null)
      letGo()
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [open, lifted])
  return (
    <ul
      ref={root}
      className={cn(
        'mt-6 lg:mt-10 -mx-1.5 grid items-start gap-x-6 gap-y-2 px-1.5 lg:gap-y-8 overflow-x-clip sm:grid-cols-2 lg:grid-cols-[repeat(4,auto)]',
        className,
      )}
    >
      {groups.map((team) => {
        const isOpen = open === team.id
        const shown =
          team.members.length <= maxFaces + 1
            ? team.members
            : team.members.slice(0, maxFaces)
        const named = shown.find((m) => last === `${team.id}/${m.name}`)
        const rest = team.members.length - shown.length
        const faceProps = (key: string) => ({
          'data-lit': lifted === key || undefined,
          onPointerEnter: (event: React.PointerEvent) => {
            if (event.pointerType === 'mouse') lift(key)
          },
          onFocus: (event: React.FocusEvent) => {
            if (event.target.matches(':focus-visible')) lift(key)
          },
          className: 'team-face relative',
        })
        return (
          <li
            key={team.id}
            data-open={isOpen || undefined}
            className="team-cluster relative flex flex-col gap-3"
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => {
                setOpen(isOpen ? null : team.id)
                letGo()
              }}
              className="flex flex-col items-start gap-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <span className="font-sans text-sm font-medium text-text">
                {t(team.name.replace(/^Omarchy /, ''))}
              </span>
              <span className="font-mono text-xs text-text-muted">
                {t(team.description)}
              </span>
            </button>
            {/* As wide as the faces: one stays lifted from face to face and
                down to its name, and is let go outside. */}
            <div
              className="team-reach flex w-fit max-w-full flex-col gap-3"
              onPointerLeave={(event) => {
                if (event.pointerType === 'mouse') letGo()
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) letGo()
              }}
            >
              <ul
                className="team-faces flex gap-(--team-gap)"
                style={
                  {
                    '--n': shown.length + (rest > 0 ? 1 : 0),
                  } as React.CSSProperties
                }
              >
                {shown.map((member, i) => {
                  const key = `${team.id}/${member.name}`
                  return (
                    <li
                      key={member.name}
                      {...faceProps(key)}
                      style={
                        {
                          '--z': shown.length + 1 - i,
                          '--i': i,
                        } as React.CSSProperties
                      }
                    >
                      <a
                        href={member.href || undefined}
                        // On touch a tap picks the person instead of following
                        // the link; the name below carries it.
                        onClick={(event) => {
                          if (matchMedia('(hover: hover)').matches) return
                          event.preventDefault()
                          if (lifted === key) letGo()
                          else lift(key)
                        }}
                        className="block size-(--team-face) overflow-hidden rounded-full ring-2 ring-(--ground)"
                      >
                        {member.avatar ? (
                          <img
                            src={member.avatar}
                            alt={member.name}
                            width={88}
                            height={88}
                            loading="lazy"
                            decoding="async"
                            // Rounded itself, or it escapes the clip mid-scale.
                            className="size-full rounded-full object-cover"
                          />
                        ) : null}
                      </a>
                    </li>
                  )
                })}
                {rest > 0 ? (
                  <li
                    {...faceProps(`${team.id}/+`)}
                    style={
                      { '--z': 0, '--i': shown.length } as React.CSSProperties
                    }
                  >
                    <Link
                      to="/teams/"
                      aria-label={`${rest} more on the teams page`}
                      className="flex size-(--team-face) items-center justify-center rounded-full bg-surface-2 font-mono text-xs text-text-secondary ring-2 ring-(--ground)"
                    >
                      +{rest}
                    </Link>
                  </li>
                ) : null}
              </ul>
              {/* Keep revealed names out of grid sizing so longer names and
                companies cannot resize columns or move neighbouring faces:
                they're laid out against the whole cluster, not these faces.
                Reserve two lines on narrow screens and three on desktop,
                including while no person is named. */}
              <p className="h-8 lg:h-12 shrink-0 font-mono text-xs text-text-muted">
                {named ? (
                  <span
                    data-gone={lifted !== last || undefined}
                    className="team-named absolute start-0 max-w-full wrap-break-word"
                  >
                    {named.href ? (
                      <a
                        href={named.href}
                        className="inline-flex items-center gap-1 text-text underline decoration-transparent underline-offset-[3px] transition-colors duration-150 ease-out hover:decoration-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {named.name}
                        <ArrowUpRightIcon className="size-3.5" />
                      </a>
                    ) : (
                      <span className="text-text">{named.name}</span>
                    )}
                    {named.meta ? ` - ${tCountries(named.meta)}` : ''}
                  </span>
                ) : null}
              </p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
