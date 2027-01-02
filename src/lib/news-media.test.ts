import assert from 'node:assert/strict'
import { test } from 'node:test'
import { withMediaAttributes } from './news-media.ts'

const team = '/news/2026/09/the-omarchy-core-team/core-team.webp'
const portal = '/news/2026/11/omarchy-4-5/omarchy-4-5-captive-portal.webp'
const loop = '/news/2026/12/omarchy-4-6/omarchy-4-6-fingerprint.mp4'

test('pictures get their size, and all but the first load when near', async () => {
  assert.equal(
    await withMediaAttributes(
      `<p><img\n    src="${team}" alt="A" /></p><p><img src="${team}" alt="B" /></p>`,
    ),
    `<p><img src="${team}" alt="A" width="1650" height="240" /></p><p><img src="${team}" alt="B" width="1650" height="240" loading="lazy" /></p>`,
  )
})

test('a width the post sets keeps the shape of the picture', async () => {
  // The file is 760 by 824.
  assert.equal(
    await withMediaAttributes(`<img src="${portal}" width="380" />`),
    `<img src="${portal}" width="380" height="412" />`,
  )
})

test('a loop can be paused, and loads nothing until its script starts it', async () => {
  assert.equal(
    await withMediaAttributes(
      `<video src="${loop}" autoplay="" muted="" loop="" playsinline="" aria-label="Demo">\n</video>`,
    ),
    `<video src="${loop}" data-autoplay muted="" loop="" playsinline="" aria-label="Demo" width="1440" height="900" controls preload="none">\n</video>`,
  )
})
