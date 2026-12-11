/** All languages offered in the picker, in the order of the Figma grid. */
export const LANGUAGES = [
  'en', 'de', 'it',
  'es', 'fr', 'pt',
  'nl', 'da', 'pl',
  'tr', 'sv', 'ja',
  'cs', 'ko', 'zh',
] as const

export type Language = (typeof LANGUAGES)[number]

export const DEFAULT_LANGUAGE: Language = 'en'

/** The language's own name, as shown in the picker. Never translated. */
export const NATIVE_NAMES: Record<Language, string> = {
  en: 'English',
  de: 'Deutsch',
  it: 'Italiano',
  es: 'Español',
  fr: 'Français',
  pt: 'Português',
  nl: 'Nederlands',
  da: 'Dansk',
  pl: 'Polski',
  tr: 'Türkçe',
  sv: 'Svenska',
  ja: '日本語',
  cs: 'Čeština',
  ko: '한국어',
  zh: '中文',
}

/** The three quick-pick languages on the Intro and in the top-bar menu, in the order of the full sheet. */
export const INTRO_PICKS: readonly Language[] = ['en', 'de', 'it']

/**
 * The quick picks for the current language: English, German, Italian; when
 * another language is chosen, it takes the third place, so the chosen flag
 * is always visible (Intro and top-bar menu).
 */
export function quickPicks(current: Language): readonly Language[] {
  if (INTRO_PICKS.includes(current)) return INTRO_PICKS
  return [INTRO_PICKS[0]!, INTRO_PICKS[1]!, current]
}

/**
 * The language the app's text is actually shown in.
 * Japanese, Korean and Chinese are selectable but show English for now
 * (decision 2026-12-10). Other languages fall back to English per text.
 */
export function contentLanguage(language: Language): Language {
  return language === 'ja' || language === 'ko' || language === 'zh' ? 'en' : language
}

/** Locale used for dates, times and prices. English uses British conventions ("Mon 20 Jul", "€40"). */
export function formattingLocale(language: Language): string {
  const content = contentLanguage(language)
  return content === 'en' ? 'en-GB' : content
}

/** Short code for the top-bar switch, e.g. "EN". */
export function shortCode(language: Language): string {
  return language.toUpperCase()
}
