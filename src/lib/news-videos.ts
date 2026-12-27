const still = matchMedia('(prefers-reduced-motion: reduce)')
const loops = () =>
  document.querySelectorAll<HTMLVideoElement>('video[data-autoplay]')
/** The loops the reader paused. */
const held = new WeakSet<HTMLVideoElement>()

still.addEventListener('change', () => {
  for (const video of loops()) {
    if (still.matches) {
      video.autoplay = false
      video.pause()
    } else if (video.preload === 'auto' && !held.has(video)) {
      video.play().catch(() => {})
    }
  }
})

/**
 * Plays a post's loops once they're near the screen. One the reader pauses
 * stays paused, and with reduced motion they all wait on their first frame.
 */
export function playNewsVideos() {
  const near = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        near.unobserve(target)
        const video = target as HTMLVideoElement
        video.preload = 'auto'
        video.autoplay = !still.matches
      }
    },
    { rootMargin: '25% 0px' },
  )
  for (const video of loops()) {
    near.observe(video)
    video.addEventListener('play', () => {
      held.delete(video)
      video.autoplay = true
    })
    video.addEventListener('pause', () => {
      // Off screen it's the browser that pauses.
      const { top, bottom } = video.getBoundingClientRect()
      if (video.autoplay && bottom > 0 && top < innerHeight) held.add(video)
    })
  }
}
