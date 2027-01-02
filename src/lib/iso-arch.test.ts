import { test } from 'node:test'
import assert from 'node:assert/strict'
import { runInNewContext } from 'node:vm'
import {
  isoArch,
  isoArchInitScript,
  isoLinks,
  type ArchHints,
} from './iso-arch.ts'

const UA = {
  firefoxLinuxArm:
    'Mozilla/5.0 (X11; Linux aarch64; rv:144.0) Gecko/20100101 Firefox/144.0',
  firefoxLinuxX86:
    'Mozilla/5.0 (X11; Linux x86_64; rv:144.0) Gecko/20100101 Firefox/144.0',
  chromeLinux:
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
  chromeWindows:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
  chromeOsArm:
    'Mozilla/5.0 (X11; CrOS aarch64 16404.45.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
  chromeMac:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36',
  chromeAndroid:
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Mobile Safari/537.36',
  safariIpad:
    'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
}
const arm64 = { architecture: 'arm', bitness: '64' }

test('the user agent names an ARM CPU', () => {
  assert.equal(isoArch(UA.firefoxLinuxArm), 'aarch64')
  assert.equal(isoArch(UA.chromeOsArm), 'aarch64')
  assert.equal(isoArch(UA.firefoxLinuxX86), 'x86_64')
})

test('Chromium tells ARM only through its client hints', () => {
  assert.equal(isoArch(UA.chromeLinux), 'x86_64')
  assert.equal(isoArch(UA.chromeLinux, arm64), 'aarch64')
  // Windows on ARM runs on Snapdragon laptops.
  assert.equal(isoArch(UA.chromeWindows, arm64), 'snapdragon')
  assert.equal(
    isoArch(UA.chromeWindows, { architecture: 'x86', bitness: '64' }),
    'x86_64',
  )
  // There is no 32-bit ARM ISO.
  assert.equal(
    isoArch(UA.chromeLinux, { architecture: 'arm', bitness: '32' }),
    'x86_64',
  )
})

test('Macs and phones stay on x86_64 even on ARM', () => {
  assert.equal(isoArch(UA.chromeMac, arm64), 'x86_64')
  assert.equal(isoArch(UA.chromeAndroid, arm64), 'x86_64')
  assert.equal(isoArch(UA.safariIpad), 'x86_64')
})

async function runInitScript(userAgent: string, hints?: ArchHints) {
  const dataset: { isoArch?: string } = {}
  const listeners: Array<() => void> = []
  const document = {
    documentElement: { dataset },
    addEventListener: (type: string, fn: () => void) => {
      if (type === 'astro:after-swap') listeners.push(fn)
    },
  }
  const navigator = {
    userAgent,
    userAgentData: hints && {
      getHighEntropyValues: () => Promise.resolve(hints),
    },
  }
  const context = { window: {}, document, navigator }
  runInNewContext(isoArchInitScript, context)
  const first = dataset.isoArch
  await Promise.resolve()
  const settled = dataset.isoArch
  delete dataset.isoArch
  listeners.forEach((fn) => fn())
  const swapped = dataset.isoArch
  runInNewContext(isoArchInitScript, context)
  return { first, settled, swapped, listeners: listeners.length }
}

test('the head script names the same ISO as isoArch', async () => {
  const hintCases: Array<ArchHints | undefined> = [
    undefined,
    arm64,
    { architecture: 'x86', bitness: '64' },
    { architecture: 'arm', bitness: '32' },
  ]
  for (const ua of Object.values(UA)) {
    for (const hints of hintCases) {
      const { first, settled, swapped, listeners } = await runInitScript(
        ua,
        hints,
      )
      const label = `${ua} ${JSON.stringify(hints)}`
      assert.equal(first, isoArch(ua), label)
      assert.equal(settled, isoArch(ua, hints), label)
      assert.equal(swapped, settled, label)
      assert.equal(listeners, 1, label)
    }
  }
})

const isos = {
  x86_64: { url: 'https://iso.omarchy.org/omarchy-4.5.0.iso' },
  aarch64: { url: 'https://iso.omarchy.org/omarchy-4.5.0-aarch64.iso' },
}

test('a build links every listed ISO from iso.omarchy.org', () => {
  assert.deepEqual(isoLinks(isos), Object.entries(isos))
})

test('a build with its own ISO host links every listed ISO from there', () => {
  assert.deepEqual(isoLinks(isos, 'https://iso.omarchy.cn'), [
    ['x86_64', { url: 'https://iso.omarchy.cn/omarchy-4.5.0.iso' }],
    ['aarch64', { url: 'https://iso.omarchy.cn/omarchy-4.5.0-aarch64.iso' }],
  ])
})
