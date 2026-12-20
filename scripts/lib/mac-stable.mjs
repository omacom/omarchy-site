import { createPublicKey, verify } from 'node:crypto'

/**
 * The stable channel's signed catalog. The release pipeline in
 * omacom/omarchy-mac-installer promotes an app version here only after its
 * gates pass, so GitHub's newest app release can be ahead of what stable
 * users should be offered.
 */
export const STABLE_CATALOG_URL =
  'https://github.com/omacom/omarchy-mac-installer/releases/download/catalog-stable/catalog-stable.signed.json'

/**
 * omacom/omarchy-mac-installer's Release/trust-root.ed25519.pub, base64.
 * Rotating that key means updating this copy too.
 */
export const TRUST_ROOT = 'dsjH9t49ZNTlVrwMsJecWnPvWNe5xTJEtJQtnyIAnsM='

const SPKI_ED25519_PREFIX = Buffer.from('302a300506032b6570032100', 'hex')

/**
 * The installer version and download URL a signed catalog envelope
 * ({ catalog: base64 JSON, signature: base64 raw Ed25519 }) offers. Throws
 * when the signature does not verify against the trust root or the
 * installer entry is malformed.
 */
export function stableInstaller(envelope, trustRoot = TRUST_ROOT) {
  const catalog = Buffer.from(String(envelope?.catalog ?? ''), 'base64')
  const signature = Buffer.from(String(envelope?.signature ?? ''), 'base64')
  const key = createPublicKey({
    key: Buffer.concat([SPKI_ED25519_PREFIX, Buffer.from(trustRoot, 'base64')]),
    format: 'der',
    type: 'spki',
  })
  if (signature.length !== 64 || !verify(null, catalog, key, signature)) {
    throw new Error('stable catalog signature does not verify')
  }
  const { latestVersion: version, downloadURL: url } =
    JSON.parse(catalog.toString('utf8')).installer ?? {}
  if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) {
    throw new Error(`stable catalog has no installer version: ${version}`)
  }
  if (
    !/^https:\/\//.test(url ?? '') ||
    !url.endsWith(`/Omarchy-Mac-Installer-${version}.dmg`)
  ) {
    throw new Error(`stable catalog download does not match ${version}: ${url}`)
  }
  return { version, url }
}

/**
 * The Mac installer entry for version.json: the stable catalog's version, its
 * download URL and checksum. It follows stable rollbacks by design, with a
 * notice. A catalog that can't be read or verified, a download that doesn't
 * answer 200, or a missing or malformed `.sha256` keeps `current`, with a
 * warning naming what failed.
 */
export async function macInstallerEntry({
  current,
  fetch = globalThis.fetch,
  trustRoot = TRUST_ROOT,
  log = console,
}) {
  const keep = (why) => {
    log.warn(`version.json: ${why}; keeping Mac installer ${current?.version}`)
    return current
  }
  let installer
  try {
    const res = await fetch(STABLE_CATALOG_URL)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    installer = stableInstaller(await res.json(), trustRoot)
  } catch (error) {
    return keep(`stable Mac catalog not read, ${error.message}`)
  }
  const { version, url } = installer
  const dmg = await fetch(url, { method: 'HEAD' }).then(
    (res) => res.status,
    (error) => error.message,
  )
  if (dmg !== 200)
    return keep(`Mac installer ${version} at ${url} answered ${dmg}`)
  let sha256
  let reason = 'malformed'
  try {
    const res = await fetch(`${url}.sha256`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    sha256 = /^[0-9a-f]{64}\b/.exec(await res.text())?.[0]
  } catch (error) {
    reason = error.message
  }
  if (!sha256) {
    return keep(
      `no valid checksum for Mac installer ${version} at ${url}.sha256 (${reason})`,
    )
  }
  if (
    current?.version &&
    version.localeCompare(current.version, 'en', { numeric: true }) < 0
  ) {
    log.log(
      `version.json: stable Mac catalog rolled back from ${current.version} to ${version}; following it`,
    )
  }
  return { version, url, sha256 }
}
