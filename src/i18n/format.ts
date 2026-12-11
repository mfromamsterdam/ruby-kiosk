import { formattingLocale, type Language } from './languages'

/*
 * Dates and times in the style of the designs, per language.
 * English follows Figma exactly: "Mo 20 Jul", "3pm".
 */

const EN_WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

/** "Mo 20 Jul" (en) · "Mo., 20. Juli" (de) · "lun 20 lug" (it) */
export function formatDayMonth(date: Date, language: Language): string {
  const locale = formattingLocale(language)
  if (locale === 'en-GB') {
    const month = new Intl.DateTimeFormat(locale, { month: 'short' }).format(date)
    return `${EN_WEEKDAYS[date.getDay()]} ${date.getDate()} ${month}`
  }
  return new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' }).format(date)
}

/** "3pm" (en) · "15 Uhr" (de) · "15" (it) */
export function formatHour(date: Date, language: Language): string {
  const locale = formattingLocale(language)
  if (locale === 'en-GB') {
    const hour = date.getHours() % 12 || 12
    return `${hour}${date.getHours() < 12 ? 'am' : 'pm'}`
  }
  return new Intl.DateTimeFormat(locale, { hour: 'numeric' }).format(date)
}
