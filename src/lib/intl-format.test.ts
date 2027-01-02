import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createFormat } from '../i18n/create-format.ts'
import {
  DATE_FORMATS,
  intlData,
  type DateFormatName,
} from '../i18n/intl-data.ts'
import locales from '../i18n/locales.json' with { type: 'json' }

// 62 instants, 11 days, 5 hours and 7 minutes apart: every month, weekday, day and hour comes up.
const dates = Array.from(
  { length: 62 },
  (_, i) =>
    new Date(Date.UTC(2025, 0, 1) + i * (11 * 24 * 60 + 5 * 60 + 7) * 60000),
)
// A zone moves the date before it is worded, so one language per calendar is enough.
const zones = [
  'America/New_York',
  'Europe/Sarajevo',
  'Asia/Kolkata',
  'Australia/Sydney',
  'Pacific/Chatham',
]
const numbers = [
  0, 1, 7, 12, 123, 999, 1000, 1234, 9999, 10000, 12345, 43466, 123456, 390146,
  1204788, 21700000, 0.5, 1.25, 21.7, 99.95, 1234.5, 18.35, 1.005, 1.045, 0.125,
  2.675, 8.345, 99.995, -1, -7, -1234, -21.7, -1234.5, -1204788,
]

test('bundled data formats like full ICU for every edition', () => {
  const calendars = new Set<string>()
  for (const [code, { formatLocale: tag }] of Object.entries(locales)) {
    const data = intlData(tag)
    const format = createFormat(data)
    const first = !calendars.has(data.calendar)
    calendars.add(data.calendar)
    for (const [name, options] of Object.entries(DATE_FORMATS))
      for (const timeZone of first ? ['UTC', ...zones] : ['UTC']) {
        const expected = new Intl.DateTimeFormat(tag, { ...options, timeZone })
        for (const date of dates)
          assert.equal(
            format.date(name as DateFormatName, date, timeZone),
            expected.format(date),
            `${code} ${name} ${timeZone} ${date.toISOString()}`,
          )
      }
    for (const value of numbers)
      for (const digits of [0, 1, 2])
        assert.equal(
          format.number(value, digits),
          value.toLocaleString(tag, {
            minimumFractionDigits: digits,
            maximumFractionDigits: digits,
          }),
          `${code} ${value} ${digits}`,
        )
    const regions = new Intl.DisplayNames([tag], { type: 'region' })
    for (const [region, name] of Object.entries(data.regions))
      assert.equal(name, regions.of(region), `${code} ${region}`)
  }
})
