import { expect, test } from '@playwright/test'
import { formatDayMonth, formatHour } from '../../src/i18n/format'
import { LANGUAGES, quickPicks, type Language } from '../../src/i18n/languages'
import { de } from '../../src/i18n/strings/de'
import { it as italian } from '../../src/i18n/strings/it'
import { ALL_KEYS, ENGLISH_ONLY_KEYS, translate } from '../../src/i18n/translate'

test('15 languages are offered', () => {
  expect(LANGUAGES).toHaveLength(15)
})

for (const [name, table] of [['German', de], ['Italian', italian]] as const) {
  test(`${name} translates every key`, () => {
    const missing = ALL_KEYS.filter((key) => !ENGLISH_ONLY_KEYS.has(key) && !(key in table))
    expect(missing).toEqual([])
  })
}

test('the bell screen title stays English; the rest of the bell screen is translated', () => {
  expect(translate('de', 'intro.title')).toBe('Ring to\ncheck in')
  expect(translate('it', 'intro.title')).toBe('Ring to\ncheck in')
  expect(translate('de', 'intro.press')).toBe('Drücken')
})

test('Japanese, Korean and Chinese show English for now', () => {
  for (const language of ['ja', 'ko', 'zh'] satisfies Language[]) {
    expect(translate(language, 'booking.continue')).toBe('Continue check-in')
  }
})

test('untranslated languages fall back to English', () => {
  expect(translate('sv', 'booking.continue')).toBe('Continue check-in')
})

test('plurals and placeholders', () => {
  expect(translate('en', 'booking.nights', { count: 1 })).toBe('1 night')
  expect(translate('en', 'booking.nights', { count: 2 })).toBe('2 nights')
  expect(translate('de', 'booking.guests', { count: 2 })).toBe('2 Gäste')
  expect(translate('en', 'end.title', { name: 'Mark' })).toBe('Enjoy your stay,\nMark')
})

test('dates and times in the style of the designs', () => {
  const monday = new Date(2026, 6, 20, 15) // Mo 20 Jul, 3 pm
  expect(formatDayMonth(monday, 'en')).toBe('Mo 20 Jul')
  expect(formatHour(monday, 'en')).toBe('3pm')
  expect(formatHour(new Date(2026, 6, 22, 11), 'en')).toBe('11am')
})

test('quick picks: English first; another chosen language takes the third place', () => {
  expect(quickPicks('en')).toEqual(['en', 'de', 'it'])
  expect(quickPicks('it')).toEqual(['en', 'de', 'it'])
  expect(quickPicks('nl')).toEqual(['en', 'de', 'nl'])
  expect(quickPicks('ja')).toEqual(['en', 'de', 'ja'])
})
