import { useEffect, useRef } from 'react'
import { onFieldPaint } from '@/lib/field-backdrop'
import type { FieldLayout } from '@/lib/field-backdrop'

const BLUR = 8
const PAD = BLUR * 3

/** Cache just the field patch under the card, with its original blur.
 * Native backdrop filtering remains for content, scrolling and entrances. */
export function MusicBackdrop() {
  const surface = useRef<HTMLSpanElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const tint = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const box = surface.current
    const image = canvas.current
    const wash = tint.current
    if (!box || !image || !wash) return
    const ctx = image.getContext('2d', { alpha: false })
    if (
      !ctx ||
      !('filter' in ctx) ||
      !CSS.supports('backdrop-filter', `blur(${BLUR}px)`)
    )
      return

    let rect = box.getBoundingClientRect()
    let layout: FieldLayout | null = null
    let sampled = false
    let source: HTMLCanvasElement | null = null
    let scrolling = false
    let scrollEnd = 0
    let crop: DOMRect | null = null
    let scale = 0
    const show = (next: boolean) => {
      if (next === sampled) return
      sampled = next
      image.style.visibility = next ? 'visible' : 'hidden'
      wash.style.backdropFilter = next ? 'none' : ''
    }
    const measure = () => {
      rect = box.getBoundingClientRect()
      layout = null
      show(false)
    }
    const onScroll = () => {
      scrolling = true
      // Use the real page backdrop until the viewport comes to rest.
      show(false)
      window.clearTimeout(scrollEnd)
      scrollEnd = window.setTimeout(() => {
        scrolling = false
        measure()
      }, 150)
    }
    const resize = new ResizeObserver(measure)
    resize.observe(box)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', onScroll, { passive: true })

    const unsubscribe = onFieldPaint((frame) => {
      if (
        source &&
        (!source.isConnected || (source === frame.canvas && !frame.ready))
      ) {
        show(false)
        source = null
        layout = null
        image.width = image.height = 1
      }
      if (scrolling || !frame.ready || rect.width < 1 || rect.height < 1) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const next = frame.layout()
      if (layout !== next || scale !== dpr) {
        const { clip, bounds, obstacles } = next
        // Compare raster edges: at fractional zoom two flush CSS edges can
        // differ by a few ten-thousandths of a pixel.
        const pixel = (edge: number) => Math.round(edge * dpr)
        if (
          pixel(rect.left - PAD) < pixel(clip.left) ||
          pixel(rect.top - PAD) < pixel(clip.top) ||
          pixel(rect.right + PAD) > pixel(clip.right) ||
          pixel(rect.bottom + PAD) > pixel(clip.bottom)
        ) {
          if (source === frame.canvas) {
            layout = null
            show(false)
          }
          return
        }
        source = frame.canvas
        layout = next
        scale = dpr
        // Cache a blocked layout too: the field texture omits overlaid text.
        crop = null
        for (const obstacle of obstacles) {
          if (
            obstacle.width > 0 &&
            obstacle.height > 0 &&
            obstacle.left < rect.right + PAD &&
            obstacle.right > rect.left - PAD &&
            obstacle.top < rect.bottom + PAD &&
            obstacle.bottom > rect.top - PAD
          ) {
            show(false)
            return
          }
        }
        const sx = frame.canvas.width / bounds.width
        const sy = frame.canvas.height / bounds.height
        crop = new DOMRect(
          (rect.left - PAD - bounds.left) * sx,
          (rect.top - PAD - bounds.top) * sy,
          (rect.width + PAD * 2) * sx,
          (rect.height + PAD * 2) * sy,
        )
      } else if (
        !crop ||
        !frame.hasDamage(crop.x, crop.y, crop.width, crop.height)
      ) {
        return
      }

      const width = Math.round(rect.width * dpr)
      const height = Math.round(rect.height * dpr)
      if (image.width !== width) image.width = width
      if (image.height !== height) image.height = height
      ctx.filter = 'none'
      ctx.fillStyle = frame.background
      ctx.fillRect(0, 0, width, height)
      ctx.imageSmoothingEnabled = false
      ctx.filter = `blur(${BLUR * dpr}px)`
      ctx.drawImage(
        frame.canvas,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        -PAD * dpr,
        -PAD * dpr,
        (rect.width + PAD * 2) * dpr,
        (rect.height + PAD * 2) * dpr,
      )
      show(true)
    })
    return () => {
      unsubscribe()
      resize.disconnect()
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', onScroll)
      window.clearTimeout(scrollEnd)
      source = null
      image.width = image.height = 1
      show(false)
    }
  }, [])

  return (
    <span
      ref={surface}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
    >
      <canvas
        ref={canvas}
        data-music-backdrop
        width={1}
        height={1}
        className="invisible absolute inset-0 h-full w-full"
      />
      <span
        ref={tint}
        className="absolute inset-0 bg-bg/85 supports-backdrop-filter:backdrop-blur-sm"
      />
    </span>
  )
}
