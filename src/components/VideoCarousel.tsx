import { t } from '@/i18n/site'
import { useInView } from 'motion/react'
import { useEffect, useState } from 'react'
import { ChevronLeftIcon, ChevronRightIcon, PlayIcon } from '@/components/icons'
import { OmarchyMark } from '@/components/Brand'
import { Button } from '@/components/ui/button'
import { RailBar, useRail } from '@/components/Rail'
import { SectionActions, SectionHeading } from '@/components/SectionHeading'
import { cn } from '@/lib/utils'
import { useIsNarrow } from '@/lib/use-media-query'

export type CarouselVideo = {
  id: string
  title: string
  channel: string
  thumb: string
  start?: number
}

/** Pressing play replaces the button with the player: focus goes along. */
const focusPlayer = (player: HTMLIFrameElement | null) =>
  player?.focus({ preventScroll: true })

export function VideoCarousel({
  title,
  description,
  videos,
  level = 2,
  anchor,
}: {
  title: string
  description?: string
  videos: readonly CarouselVideo[]
  level?: 2 | 3
  anchor?: string
}) {
  const narrow = useIsNarrow()
  const rail = useRail({ count: videos.length, align: 'center' })
  const { index, glideTo } = rail
  const [playing, setPlaying] = useState<string | null>(null)
  // On a phone the slide in view is a player already, as a tap on a thumbnail
  // can't start one on iOS: only that slide, and only once it's near.
  const near = useInView(rail.scroller, { once: true, margin: '600px 0px' })

  const goTo = (i: number) => glideTo((i + videos.length) % videos.length)

  // Leaving a slide silences it, however you left.
  useEffect(() => {
    setPlaying((current) =>
      current && current !== videos[index]?.id ? null : current,
    )
  }, [index, videos])

  const arrows = (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="icon"
        aria-label={t('Previous video')}
        onClick={() => goTo(index - 1)}
      >
        <ChevronLeftIcon className="size-5" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label={t('Next video')}
        onClick={() => goTo(index + 1)}
      >
        <ChevronRightIcon className="size-5" />
      </Button>
    </div>
  )

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          anchor={anchor}
          title={title}
          description={description}
          level={level}
          action={arrows}
        />
      </div>

      <div
        ref={rail.scroller}
        {...rail.scrollerProps}
        className="rail-bare rail-column mt-6 lg:mt-10 flex cursor-grab snap-x snap-mandatory gap-4 overflow-x-auto select-none active:cursor-grabbing motion-reduce:scroll-auto"
        aria-roledescription="carousel"
        aria-label={title}
      >
        {videos.map((video, i) => (
          <div
            key={video.id}
            className={cn(
              'w-full shrink-0 snap-center transition-[opacity,filter] duration-300 ease-out',
              i !== index && 'opacity-40 brightness-75',
            )}
            data-slide={i}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${videos.length}: ${video.title}`}
          >
            {playing === video.id || (narrow && near && i === index) ? (
              <iframe
                ref={playing === video.id ? focusPlayer : undefined}
                src={`https://www.youtube-nocookie.com/embed/${video.id}?${new URLSearchParams(
                  {
                    ...(video.start ? { start: String(video.start) } : {}),
                    ...(playing === video.id ? { autoplay: '1' } : {}),
                  },
                )}`}
                title={`${video.title} by ${video.channel}`}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
                loading="lazy"
                className="img-outlined aspect-video w-full"
              />
            ) : (
              <button
                type="button"
                tabIndex={narrow ? -1 : undefined}
                onClick={() => (i === index ? setPlaying(video.id) : goTo(i))}
                className="group relative block w-full cursor-grab text-left active:cursor-grabbing"
                aria-label={
                  i === index
                    ? `Play: ${video.title} by ${video.channel}`
                    : `Show: ${video.title} by ${video.channel}`
                }
              >
                <img
                  src={video.thumb}
                  alt=""
                  width={1280}
                  height={720}
                  loading="lazy"
                  fetchPriority="low"
                  decoding="async"
                  draggable={false}
                  className="img-outlined aspect-video w-full object-cover"
                />
                {i === index ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <span className="relative flex size-[75px] cursor-pointer items-center justify-center text-brand drop-shadow-[0_1px_6px_rgb(0_0_0/0.7)] transition-opacity duration-200 ease-out [@media(hover:hover)]:opacity-60 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:opacity-100">
                      <OmarchyMark className="absolute inset-0 size-full" />
                      <PlayIcon className="relative size-[25px]" />
                    </span>
                  </span>
                ) : null}
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-5 pt-12">
                  <span className="block font-sans text-base font-medium text-white">
                    {video.title}
                  </span>
                  <span className="mt-0.5 block font-mono text-[13px] text-white/70">
                    {video.channel}
                  </span>
                </span>
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <RailBar rail={rail} />
        <SectionActions>{arrows}</SectionActions>
      </div>
    </>
  )
}
