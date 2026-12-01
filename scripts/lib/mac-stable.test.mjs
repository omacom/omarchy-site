import assert from 'node:assert/strict'
import { generateKeyPairSync, sign } from 'node:crypto'
import { test } from 'node:test'
import {
  macInstallerEntry,
  STABLE_CATALOG_URL,
  stableInstaller,
} from './mac-stable.mjs'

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

const current = {
  version: '2.3.17',
  url: url('2.3.17'),
  sha256: 'a'.repeat(64),
}
const sum = 'b'.repeat(64)

const fakeFetch =
  (catalogEnvelope, { dmg = 200, sumFile } = {}) =>
  async (target, init) => {
    if (target === STABLE_CATALOG_URL) {
      return new Response(JSON.stringify(catalogEnvelope))
    }
    if (target.endsWith('.dmg') && init?.method === 'HEAD') {
      return new Response(null, { status: dmg })
    }
    if (target.endsWith('.dmg.sha256')) {
      if (sumFile?.response) return sumFile.response
      return sumFile === undefined
        ? new Response(`${sum}  ${target.split('/').pop()}\n`)
        : new Response(sumFile.body, { status: sumFile.status ?? 200 })
    }
    return new Response(null, { status: 404 })
  }

const run = async (catalogEnvelope, options) => {
  const lines = { warn: [], log: [] }
  const entry = await macInstallerEntry({
    current,
    trustRoot,
    fetch: fakeFetch(catalogEnvelope, options),
    log: {
      warn: (line) => lines.warn.push(line),
      log: (line) => lines.log.push(line),
    },
  })
  return { entry, ...lines }
}

const offering = (v, downloadURL = url(v)) =>
  envelope({ latestVersion: v, downloadURL })

test('lists the stable version with its checksum', async () => {
  const { entry, warn } = await run(offering('2.3.18'))
  assert.deepEqual(entry, {
    version: '2.3.18',
    url: url('2.3.18'),
    sha256: sum,
  })
  assert.deepEqual(warn, [])
})

test('keeps the listed entry when the .sha256 is missing', async () => {
  const { entry, warn } = await run(offering('2.3.18'), {
    sumFile: { body: `${sum}  Omarchy-Mac-Installer-2.3.18.dmg`, status: 404 },
  })
  assert.equal(entry, current)
  assert.match(
    warn[0],
    /2\.3\.18 .*Omarchy-Mac-Installer-2\.3\.18\.dmg\.sha256 \(HTTP 404\)/,
  )
})

test('keeps the listed entry when the .sha256 body fails to read', async () => {
  const { entry, warn } = await run(offering('2.3.18'), {
    sumFile: {
      response: {
        ok: true,
        status: 200,
        text: () => Promise.reject(new Error('body stream reset')),
      },
    },
  })
  assert.equal(entry, current)
  assert.match(warn[0], /\.sha256 \(body stream reset\)/)
})

test('keeps the listed entry when the .sha256 is malformed', async () => {
  const { entry, warn } = await run(offering('2.3.18'), {
    sumFile: { body: 'deadbeef  Omarchy-Mac-Installer-2.3.18.dmg' },
  })
  assert.equal(entry, current)
  assert.match(warn[0], /no valid checksum .*\(malformed\)/)
})

test('keeps the listed entry when the download does not answer 200', async () => {
  const { entry, warn } = await run(offering('2.3.18'), { dmg: 404 })
  assert.equal(entry, current)
  assert.match(warn[0], /answered 404/)
})

test('keeps the listed entry when the signature does not verify', async () => {
  const forged = envelope(
    { latestVersion: '2.3.18', downloadURL: url('2.3.18') },
    generateKeyPairSync('ed25519').privateKey,
  )
  const { entry, warn } = await run(forged)
  assert.equal(entry, current)
  assert.match(warn[0], /does not verify/)
})

test('keeps the listed entry when the URL names another version', async () => {
  const { entry, warn } = await run(offering('2.3.18', url('2.3.17')))
  assert.equal(entry, current)
  assert.match(warn[0], /does not match/)
})

test('follows a stable rollback, with a notice', async () => {
  const { entry, warn, log } = await run(offering('2.3.16'))
  assert.deepEqual(entry, {
    version: '2.3.16',
    url: url('2.3.16'),
    sha256: sum,
  })
  assert.deepEqual(warn, [])
  assert.match(log[0], /rolled back from 2\.3\.17 to 2\.3\.16/)
})
