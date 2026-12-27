import { readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

// The checkout the files are served from, as in assemble-static.mjs.
const SITE = process.env.OMARCHY_SITE_DIR ?? process.cwd()
const MEDIA = /<(img|video)\s+src="(\/news\/[^"]+)"([^>]*?)( \/)?>/g

/**
 * A post's pictures and videos as its page shows them. Each has its size, so
 * the text holds still while it loads, and every picture but the first loads
 * when it's near. A video has controls and loads nothing yet: news-videos.ts
 * starts the ones that autoplay. Done here and not in bin/build-news, because
 * translations are hashed against the post's HTML.
 */
export async function withMediaAttributes(html: string): Promise<string> {
  const tags = await Promise.all(
    [...html.matchAll(MEDIA)].map(
      async ([, tag, src, attrs, slash = ''], index) => {
        const file = path.join(SITE, src)
        const video = tag === 'video'
        const size = video
          ? videoSize(await readFile(file))
          : await sharp(file).metadata()
        if (size) {
          // A width the post sets ({: width="380"}) keeps the picture's shape.
          const width = Number(attrs.match(/ width="(\d+)"/)?.[1] ?? size.width)
          const height = Math.round((width * size.height) / size.width)
          attrs = `${attrs.replace(/ width="\d+"/, '')} width="${width}" height="${height}"`
        }
        if (video)
          attrs = `${attrs.replace(' autoplay=""', ' data-autoplay')} controls preload="none"`
        else if (index > 0) attrs += ' loading="lazy"'
        return `<${tag} src="${src}"${attrs}${slash}>`
      },
    ),
  )
  return html.replace(MEDIA, () => tags.shift()!)
}

/** An MP4's size, from the header of its first video track. Other kinds go
 *  without one. */
function videoSize(data: Buffer) {
  for (
    let at = data.indexOf('tkhd');
    at > 0;
    at = data.indexOf('tkhd', at + 4)
  ) {
    // The header ends in width and height, 16.16 fixed point: 0 for sound.
    const end = at + (data[at + 4] === 1 ? 92 : 80)
    const width = data.readUInt32BE(end) >>> 16
    const height = data.readUInt32BE(end + 4) >>> 16
    if (width && height) return { width, height }
  }
  return undefined
}
