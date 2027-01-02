import { searchable, t } from '@/i18n/site'
import { date, monthIndex, region, type DateFormatName } from '@/i18n/format'
import { PageHeading } from '@/components/PageHeading'
import { useEffect, useState } from 'react'
import { MeetupCover, MeetupPoster } from '@/components/MeetupCover'
import { MeetupMap, PIN_AT, WHOLE_MAP, boxAround } from '@/components/MeetupMap'
import { SectionActions } from '@/components/SectionHeading'
import { SearchField } from '@/components/SearchField'
import { ArrowRightIcon } from '@/components/icons'
import meetups from '@/data/meetups.json'
import { REGIONS, regionOf } from '@/lib/regions'
import type { Region } from '@/lib/regions'
import { cn } from '@/lib/utils'

/** A meetup as the data carries it. Written out rather than read off the
 *  JSON, whose shape shifts with what the calendar happens to hold. */
type Meetup = {
  id: string
  title: string
  url: string
  start: string
  timezone: string | null
  address: string | null
  city: string | null
  country: string | null
  cover: string | null
  coverSmall?: string
  coverWidth?: number
  coverHeight?: number
  geo: { lat: number; lon: number; approximate?: boolean } | null
}
const events: Meetup[] = meetups.events

const CALENDAR_URL = 'https://luma.com/omarchy'

/** The country's name from its code, or the code when it is not one. */
const countryOf = region

/** Where a meetup is: city and country, the address when there is no
 *  city, or nothing when the calendar keeps the place for its guests. */
function whereOf(meetup: Meetup) {
  // The Shenzhen organizer prefers a city-only label for this event.
  if (meetup.id === 'evt-zrKN452ONQBHEun') return 'Shenzhen'

  const country = meetup.country ? countryOf(meetup.country) : ''
  if (meetup.city) {
    // Some calendars name the country in the city already.
    if (!country || meetup.city.includes(country)) return meetup.city
    return `${meetup.city}, ${country}`
  }
  return meetup.address || country
}

const inZone = (meetup: Meetup, format: DateFormatName) =>
  date(format, new Date(meetup.start), meetup.timezone || 'UTC')

function MeetupCard({
  meetup,
  active,
  ended,
  onActive,
}: {
  meetup: Meetup
  active: boolean
  ended: boolean
  onActive: (id: string | null) => void
}) {
  const where = whereOf(meetup)
  const grey =
    ended &&
    !active &&
    'opacity-70 grayscale group-hover:opacity-100 group-hover:grayscale-0'
  return (
    <li
      id={`meetup-${meetup.id}`}
      onMouseEnter={() => onActive(meetup.id)}
      onMouseLeave={() => onActive(null)}
    >
      <a
        href={meetup.url}
        className={cn(
          'group grid grid-cols-[84px_minmax(0,1fr)] items-center gap-x-3.5 border-t border-border-subtle py-3.5 sm:block sm:border-0 sm:py-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring',
          active && '[&_h3]:text-brand',
        )}
      >
        {meetup.cover ? (
          <MeetupPoster
            src={meetup.cover}
            small={meetup.coverSmall}
            sizes="(min-width: 40rem) 310px, 84px"
            alt={meetup.title}
            width={meetup.coverWidth}
            height={meetup.coverHeight}
            loading="lazy"
            decoding="async"
            className={cn(
              'row-span-3 aspect-square w-full object-cover transition-[outline-color,filter,opacity] duration-150 ease-out',
              active && 'outline-2 outline-offset-2 outline-brand',
              grey,
            )}
          />
        ) : (
          <div
            className={cn(
              'row-span-3 aspect-square w-full transition-[filter,opacity] duration-150 ease-out',
              grey,
            )}
          >
            <MeetupCover />
          </div>
        )}
        <p className="font-mono text-xs text-brand sm:mt-3 sm:text-text-muted">
          <time dateTime={meetup.start}>
            {inZone(meetup, 'weekdayMonthDay')}
            {' · '}
            {inZone(meetup, 'time')}
          </time>
        </p>
        <h3 className="my-1 text-[15px] leading-5 font-medium wrap-break-word text-text group-hover:text-brand sm:mb-0 sm:line-clamp-2 sm:text-lg">
          {meetup.title}
        </h3>
        {where ? (
          <p className="font-mono text-xs text-text-muted sm:mt-1 sm:truncate">
            {where}
          </p>
        ) : null}
      </a>
    </li>
  )
}

export function MeetupsPage({
  rules,
  builtAt,
}: {
  rules: string
  builtAt: number
}) {
  // Keep cards in place when an event starts between the build and hydration.
  const [now, setNow] = useState(builtAt)
  useEffect(() => setNow(Date.now()), [])
  const allUpcoming = events
    .filter((event) => Date.parse(event.start) >= builtAt)
    .sort((a, b) => Date.parse(a.start) - Date.parse(b.start))
  const allPast = events
    .filter((event) => Date.parse(event.start) < builtAt)
    .sort((a, b) => Date.parse(b.start) - Date.parse(a.start))

  const [query, setQuery] = useState('')
  const words = searchable(query).split(/\s+/).filter(Boolean)
  const [region, setRegion] = useState<Region | null>(null)
  const regions = REGIONS.filter((r) =>
    allUpcoming.some((e) => regionOf(e.country) === r),
  )
  function matches(event: Meetup) {
    // Events without a public location appear under every region.
    if (region && event.country && regionOf(event.country) !== region)
      return false
    if (!words.length) return true
    // The label can leave the country out.
    const country = event.country && countryOf(event.country)
    const text = searchable(
      [event.title, whereOf(event), event.address, event.country, country].join(
        ' ',
      ),
    )
    return words.every((word) => text.includes(word))
  }
  const upcoming = allUpcoming.filter(matches)
  const past = allPast.filter(matches)
  const shown = new Set([...upcoming, ...past])
  const pins = [...allUpcoming, ...allPast].map((event) => ({
    id: event.id,
    title: event.title,
    url: event.url,
    when: `${inZone(event, 'weekdayMonthDay')} · ${inZone(event, 'time')}`,
    where: whereOf(event),
    cover: event.cover,
    coverSmall: event.coverSmall,
    shown: shown.has(event),
    past: Date.parse(event.start) < now,
    approximate: Boolean(event.geo?.approximate),
  }))
  // The map closes in on the upcoming meetups shown. A search that only
  // finds past ones leaves it on the whole world, where those sit grey.
  const box =
    region || words.length > 0
      ? boxAround(
          upcoming.flatMap((e) =>
            PIN_AT.get(e.id) ? [PIN_AT.get(e.id)!] : [],
          ),
        )
      : WHOLE_MAP

  const [active, setActive] = useState<string | null>(null)

  // Around the first, Auckland can be a month ahead of Los Angeles.
  const months: {
    name: string
    id: string
    order: number
    meetups: Meetup[]
  }[] = []
  for (const meetup of upcoming) {
    const order = monthIndex(new Date(meetup.start), meetup.timezone || 'UTC')
    const month = months.find((m) => m.order === order)
    if (month) month.meetups.push(meetup)
    else {
      const name = inZone(meetup, 'monthYear')
      months.push({
        name,
        id: name.toLowerCase().replace(/\s+/g, '-'),
        order,
        meetups: [meetup],
      })
    }
  }
  months.sort((a, b) => a.order - b.order)

  const calendar = (
    <a
      href={CALENDAR_URL}
      className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 py-2 text-sm font-medium whitespace-nowrap text-text underline decoration-current underline-offset-4 transition-colors duration-150 hover:text-brand hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring [&_svg]:size-5 [&_svg]:shrink-0"
    >
      {t('The calendar on Luma')}
      <ArrowRightIcon className="rtl:-scale-x-100" aria-hidden="true" />
    </a>
  )

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <PageHeading title={t('Meetups')}>
        <div className="mx-auto mt-3 max-w-2xl text-center">
          <p className="text-[15px] leading-relaxed text-text-secondary [text-wrap:pretty]">
            {t(
              'Omarchy meetups are popping up around the world. Find one near you, or start one. They all live on the Omarchy calendar on Luma.',
            )}
          </p>
          <div className="mt-3 hidden sm:block">{calendar}</div>
        </div>
      </PageHeading>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <nav
          aria-label={t('Filter the meetups by region')}
          className="min-w-0 flex-1"
        >
          <ul className="flex flex-wrap gap-1.5 max-sm:[&>li]:grow sm:gap-2">
            {[null, ...regions].map((r) => {
              const on = region === r
              const count = r
                ? allUpcoming.filter((e) => regionOf(e.country) === r).length
                : allUpcoming.length
              return (
                <li key={r ?? 'all'}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setRegion(r)}
                    className={cn(
                      'inline-flex min-h-11 w-full items-center justify-center gap-1.5 border px-1.5 text-[13px] transition-colors sm:min-h-10 sm:gap-2 sm:px-3 sm:text-sm duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                      on
                        ? 'border-brand bg-brand-fill text-brand-ink'
                        : 'border-border-strong bg-surface text-text hover:bg-surface-2',
                    )}
                  >
                    {t(r ?? 'Everywhere')}
                    <span
                      className={cn(
                        'font-mono text-xs',
                        on ? 'text-brand-ink/70' : 'text-text-muted',
                      )}
                    >
                      {count}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>
        <form
          role="search"
          onSubmit={(event) => event.preventDefault()}
          className="shrink-0 sm:w-60"
        >
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder={t('Search meetups')}
            label={t('Search the meetups')}
            inputClassName="h-11 sm:h-10"
          />
        </form>
      </div>

      <MeetupMap
        pins={pins}
        box={box}
        active={active}
        onActive={setActive}
        className="mt-6 hidden sm:block"
      />
      <p className="mt-2 hidden text-end text-xs text-text-muted sm:block">
        <a
          href="https://www.openstreetmap.org/copyright"
          dir="ltr"
          className="underline underline-offset-2 hover:text-text"
        >
          © OpenStreetMap contributors
        </a>
      </p>

      {months.length === 0 ? (
        <p role="status" className="mt-10 text-[15px] text-text-secondary">
          {words.length > 0
            ? past.length > 0
              ? t('Nothing coming up that matches. Past ones are below.')
              : t('No meetups match that. The next one may be yours.')
            : region
              ? t('Nothing coming up there yet. The next one may be yours.')
              : t(
                  'Nothing on the calendar right now. The next one may be yours.',
                )}
        </p>
      ) : (
        months.map((month) => (
          <section
            key={month.id}
            aria-labelledby={`month-${month.id}`}
            className="mt-6 sm:mt-12 sm:first-of-type:mt-10"
          >
            <div className="flex items-baseline gap-3">
              <h2
                id={`month-${month.id}`}
                className="font-sans text-lg font-medium text-text"
              >
                {month.name}
              </h2>
              <span className="font-mono text-xs text-text-muted">
                {month.meetups.length}
              </span>
            </div>
            <ul className="mt-2 sm:mt-5 sm:grid sm:grid-cols-3 sm:gap-x-6 sm:gap-y-8 lg:grid-cols-4">
              {month.meetups.map((meetup) => (
                <MeetupCard
                  key={meetup.id}
                  meetup={meetup}
                  active={active === meetup.id}
                  ended={Date.parse(meetup.start) < now}
                  onActive={setActive}
                />
              ))}
            </ul>
          </section>
        ))
      )}

      <SectionActions>{calendar}</SectionActions>

      {past.length > 0 ? (
        <section
          aria-labelledby="past-meetups"
          className="mt-14 border-t border-border-subtle pt-10"
        >
          <div className="flex items-baseline gap-3">
            <h2
              id="past-meetups"
              className="font-sans text-lg font-medium text-text"
            >
              {t('Already happened')}
            </h2>
            <span className="font-mono text-xs text-text-muted">
              {past.length}
            </span>
          </div>
          <ul className="mt-5 grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 lg:grid-cols-6">
            {past.map((meetup) => {
              const where = whereOf(meetup)
              return (
                <li
                  key={meetup.id}
                  id={`meetup-${meetup.id}`}
                  onMouseEnter={() => setActive(meetup.id)}
                  onMouseLeave={() => setActive(null)}
                >
                  <a
                    href={meetup.url}
                    className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                  >
                    <div
                      className={cn(
                        'aspect-square w-full overflow-hidden bg-bg-deep grayscale transition-[filter,opacity] duration-200 ease-out group-hover:opacity-100 group-hover:grayscale-0',
                        active === meetup.id
                          ? 'opacity-100 grayscale-0'
                          : 'opacity-70',
                      )}
                    >
                      {meetup.cover ? (
                        <MeetupPoster
                          src={meetup.cover}
                          small={meetup.coverSmall}
                          sizes="(min-width: 64rem) 171px, (min-width: 40rem) 23vw, calc((100vw - 4rem) / 3)"
                          alt={meetup.title}
                          width={meetup.coverWidth}
                          height={meetup.coverHeight}
                          loading="lazy"
                          decoding="async"
                          className="size-full object-cover"
                        />
                      ) : (
                        <MeetupCover />
                      )}
                    </div>
                    <p className="mt-2 font-mono text-xs text-text-muted">
                      <time dateTime={meetup.start}>
                        {inZone(meetup, 'monthDay')}
                      </time>
                      {where ? ` · ${where}` : ''}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-sm text-text-secondary transition-colors duration-150 ease-out group-hover:text-text">
                      {meetup.title}
                    </p>
                  </a>
                </li>
              )
            })}
          </ul>
        </section>
      ) : null}

      {rules ? (
        <section
          id="run-your-own"
          className="mt-14 max-w-3xl scroll-mt-[calc(var(--nav-h)+2rem)] border-t border-border-subtle pt-10"
        >
          <div
            className="prose ported"
            dangerouslySetInnerHTML={{ __html: rules }}
          />
        </section>
      ) : null}
    </main>
  )
}
