export type IsoArch = 'x86_64' | 'aarch64' | 'snapdragon'

/** What Chromium's User-Agent Client Hints say about the machine, from
 *  navigator.userAgentData.getHighEntropyValues(['architecture', 'bitness']). */
export interface ArchHints {
  architecture?: string
  bitness?: string
}

/**
 * The ISO the visitor's own machine most likely boots, from what the
 * browser says about itself: snapdragon for Windows on 64-bit ARM, which
 * runs on Snapdragon laptops, aarch64 for any other 64-bit ARM, x86_64
 * otherwise. Firefox names the CPU in its user agent on Linux; Chromium
 * reports x86_64 there and on Windows whatever the CPU, so only its client
 * hints tell. Macs, iPhones, iPads and Android phones stay on x86_64: an
 * Apple Silicon Mac installs from macOS, not from the ISO, and a phone is
 * not the machine being installed.
 */
export function isoArch(userAgent: string, hints?: ArchHints): IsoArch {
  if (/Mac|iPhone|iPad|Android/.test(userAgent)) return 'x86_64'
  const arm =
    /\b(aarch64|arm64)\b/i.test(userAgent) ||
    (hints?.architecture === 'arm' && hints.bitness === '64')
  if (!arm) return 'x86_64'
  return /Windows/.test(userAgent) ? 'snapdragon' : 'aarch64'
}

// Astro replaces the root attributes on a page swap.
export const isoArchInitScript = `((detect) => {
  if (window.__isoArch) return
  const apply = () => {
    document.documentElement.dataset.isoArch = window.__isoArch
  }
  const update = (hints) => {
    window.__isoArch = detect(navigator.userAgent, hints)
    apply()
  }
  update()
  document.addEventListener('astro:after-swap', apply)
  navigator.userAgentData?.getHighEntropyValues?.(['architecture', 'bitness'])
    .then(update, () => {})
})(${isoArch})`

export type IsoLinks = Array<[string, { url: string }]>

/**
 * The ISOs a build links, in version.json's order. A build can name the
 * host they come from: omarchy.cn's copy of the zh-CN edition serves
 * mainland China, so it links iso.omarchy.cn, and offers the China
 * edition's ISOs. That host mirrors every ISO on iso.omarchy.org under the
 * same path, synced every ten minutes.
 */
export function isoLinks(
  isos: Record<string, { url: string }>,
  origin?: string,
): IsoLinks {
  return Object.entries(isos).map(([arch, iso]) => [
    arch,
    { url: new URL(new URL(iso.url).pathname, origin || iso.url).href },
  ])
}
