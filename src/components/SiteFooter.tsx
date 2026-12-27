import { t, locale } from '@/i18n/site'
import { Link } from '@tanstack/react-router'
import { OmarchyWordmark } from '@/components/Brand'
import { PixelBackdrop } from '@/components/HeroShader'
import { FooterLanguages } from '@/components/LanguageSwitcher'
import {
  CloudflareMark,
  DigitalOceanMark,
  ThirtySevenSignalsMark,
} from '@/components/PartnerLogos'
import { useTopLink } from '@/lib/hash-scroll'

const columns = [
  {
    title: t('Explore'),
    links: [
      { label: t('News'), to: '/news/' },
      { label: t('Manual'), to: '/manual/' },
      { label: t('Plugins'), href: 'https://plugins.omarchy.org' },
      { label: t('Themes'), href: 'https://themes.omarchy.org' },
    ],
  },
  {
    title: t('Community'),
    links: [
      { label: 'Discord', href: 'https://discord.gg/tXFUdasqhY' },
      { label: 'X', href: 'https://x.com/omarchy' },
      { label: t('Meetups'), to: '/meetups/' },
      { label: t('Teams'), to: '/teams/' },
      { label: t('Workstations'), splat: 'workstations' },
      { label: t('Doctrine'), to: '/doctrine/' },
    ],
  },
  {
    title: t('Foundation'),
    links: [
      { label: t('About'), splat: 'foundation' },
      { label: t('Staff'), splat: 'staff' },
      { label: t('Patrons'), splat: 'patrons' },
      { label: t('Sponsorships'), splat: 'sponsorships' },
      { label: 'AIR', splat: 'air' },
    ],
  },
  {
    title: t('Project'),
    links: [
      { label: t('Security'), splat: 'security' },
      { label: 'GitHub', href: 'https://github.com/omacom/omarchy' },
      { label: t('Brand'), splat: 'brand' },
      {
        label: t('Merch'),
        href: 'https://supply.37signals.com/collections/omarchy',
      },
    ],
  },
] as const

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

const footerLink = `text-text-secondary underline decoration-transparent underline-offset-4 transition-colors duration-150 ease-out hover:text-brand hover:decoration-current ${focusRing}`

/** Han and kana editions put no space between words, so "by DHH" cannot
 *  trail the tagline on the same line the way it does in a spaced script. */
const ideographic = ['Hans', 'Hant', 'Jpan'].includes(locale.script)

export function SiteFooter({ path }: { path: string }) {
  const homeLink = useTopLink()
  return (
    <footer
      className="relative isolate overflow-hidden border-t border-border-subtle"
      style={{
        // The field paints this itself; declared here so the ground is
        // already right for the frame before the canvas warms up.
        background: 'var(--t-field-bg)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <PixelBackdrop className="footer-rise" />

      {/* Room below the last row for the music player. */}
      <div className="footer-rise relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:pb-20">
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
          <div className="flex w-full shrink-0 flex-col sm:w-max lg:w-96 lg:self-start">
            <Link
              to="/"
              aria-label={t('Omarchy home')}
              onClick={homeLink}
              data-quiet
              // Beside the columns, its letters are centered on their titles.
              className={`group block lg:-mt-1 ${focusRing}`}
            >
              <OmarchyWordmark className="h-6 w-auto text-brand transition-colors duration-150 ease-out group-hover:text-(--t-field-hover)" />
            </Link>
            <p
              data-quiet
              // Beside the columns, on the same 24px rows as their links.
              className="mt-4 text-sm leading-relaxed text-text-muted [text-wrap:pretty] lg:mt-[11px] lg:leading-6"
            >
              <span className="block">
                {ideographic ? (
                  <>
                    {t('Beautiful, fun & agentic Linux')}
                    <a href="https://dhh.dk" className={`block ${footerLink}`}>
                      {t('By DHH')}
                    </a>
                  </>
                ) : (
                  <>
                    {t('Beautiful, fun & agentic Linux')}{' '}
                    <span className="whitespace-nowrap">
                      {t('by')}{' '}
                      <a href="https://dhh.dk" className={footerLink}>
                        DHH
                      </a>
                    </span>
                  </>
                )}
              </span>
              <span className="block">
                {t('The malleable OS for the age of agents.')}
              </span>
            </p>

            <div className="mt-4 flex flex-col text-sm leading-relaxed text-text-muted [text-wrap:pretty] lg:mt-6 lg:leading-6">
              <p data-quiet>
                {t('Incubated at')}{' '}
                {/* Keep the link inline to preserve the paragraph baseline. */}
                <a href="https://37signals.com" className={footerLink}>
                  <ThirtySevenSignalsMark className="me-[3px] inline-block size-4 shrink-0 align-[-0.28em]" />
                  37signals
                </a>
              </p>
              <p data-quiet>
                {t('Hosting by')}{' '}
                <a href="https://cloudflare.com" className={footerLink}>
                  <CloudflareMark className="me-[5px] inline-block h-3 w-auto shrink-0 align-[-0.15em]" />
                  Cloudflare
                </a>
              </p>
              <p data-quiet>
                {t('Compute by')}{' '}
                <a href="https://www.digitalocean.com" className={footerLink}>
                  <DigitalOceanMark className="me-[5px] inline-block size-4 shrink-0 align-[-0.2em]" />
                  DigitalOcean
                </a>
              </p>
            </div>
          </div>

          <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 xl:gap-x-10">
            {columns.map((col) => (
              <nav key={col.title} data-quiet aria-label={col.title}>
                <h2 className="font-sans text-xs tracking-widest text-text-muted uppercase">
                  {col.title}
                </h2>
                {/* 24px a row, more on a phone, for thumbs. */}
                <ul className="mt-[17px] flex flex-col gap-1 text-sm max-sm:gap-3.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      {'splat' in link ? (
                        <Link
                          to="/$/"
                          params={{ _splat: link.splat }}
                          className={footerLink}
                        >
                          {link.label}
                        </Link>
                      ) : 'to' in link ? (
                        <Link to={link.to} className={footerLink}>
                          {link.label}
                        </Link>
                      ) : (
                        <a href={link.href} className={footerLink}>
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        {/* Beside the columns, under the wordmark, Explore and Project. */}
        <div className="mt-12 flex flex-col gap-2 border-t border-border-subtle pt-6 text-[13px] text-text-muted sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-y-5 lg:flex-nowrap lg:gap-10">
          <p data-quiet className="lg:w-96 lg:shrink-0">
            <Link to="/$/" params={{ _splat: 'brand' }} className={footerLink}>
              Omarchy™
            </Link>
            {t('. All rights reserved.')}
          </p>
          <div className="contents lg:flex lg:min-w-0 lg:flex-1 lg:items-center lg:gap-x-6 xl:gap-x-10">
            <p data-quiet className="lg:min-w-0 lg:flex-1 lg:pe-6">
              {t('Partner inquiries:')}{' '}
              <a href="mailto:foundation@omarchy.org" className={footerLink}>
                foundation@omarchy.org
              </a>
            </p>
            {/* A column wide, with the globe hanging before it so the name is
                in line with the links. A longer name takes room from the line
                before it. Taller than its row, for touch. */}
            <div
              data-quiet
              className="flex sm:-my-3 lg:-ms-6 lg:min-w-[calc((100%-4.5rem)/4+1.5rem)] lg:shrink-0 xl:min-w-[calc((100%-7.5rem)/4+1.5rem)]"
            >
              <FooterLanguages path={path} />
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
