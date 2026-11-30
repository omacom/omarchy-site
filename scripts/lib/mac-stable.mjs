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
