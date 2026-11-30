import assert from 'node:assert/strict'
import { generateKeyPairSync, sign } from 'node:crypto'
import { test } from 'node:test'
import { stableInstaller } from './mac-stable.mjs'

const { publicKey, privateKey } = generateKeyPairSync('ed25519')
const trustRoot = publicKey
  .export({ format: 'der', type: 'spki' })
  .subarray(-32)
  .toString('base64')

const url = (v) =>
  `https://mac.omarchy.org/v1/installer/${v}/Omarchy-Mac-Installer-${v}.dmg`

const envelope = (installer, key = privateKey) => {
  const catalog = Buffer.from(JSON.stringify({ schemaVersion: 4, installer }))
  return {
    catalog: catalog.toString('base64'),
    schema_version: 1,
    signature: sign(null, catalog, key).toString('base64'),
  }
}

test('offers the version and download the signed catalog names', () => {
  assert.deepEqual(
    stableInstaller(
      envelope({ latestVersion: '2.3.16', downloadURL: url('2.3.16') }),
      trustRoot,
    ),
    { version: '2.3.16', url: url('2.3.16') },
  )
})

test('refuses a catalog signed by another key', () => {
  const other = generateKeyPairSync('ed25519').privateKey
  assert.throws(
    () =>
      stableInstaller(
        envelope(
          { latestVersion: '2.3.17', downloadURL: url('2.3.17') },
          other,
        ),
        trustRoot,
      ),
    /does not verify/,
  )
})

test('refuses a catalog edited after signing', () => {
  const signed = envelope({
    latestVersion: '2.3.16',
    downloadURL: url('2.3.16'),
  })
  const edited = Buffer.from(signed.catalog, 'base64')
    .toString()
    .replaceAll('2.3.16', '2.3.17')
  assert.throws(
    () =>
      stableInstaller(
        { ...signed, catalog: Buffer.from(edited).toString('base64') },
        trustRoot,
      ),
    /does not verify/,
  )
})

test('refuses a download that is not the named version', () => {
  assert.throws(
    () =>
      stableInstaller(
        envelope({ latestVersion: '2.3.16', downloadURL: url('2.3.17') }),
        trustRoot,
      ),
    /does not match/,
  )
})
