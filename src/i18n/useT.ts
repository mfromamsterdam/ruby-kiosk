import { useCallback } from 'react'
import { formattingLocale } from './languages'
import { useLanguage } from './languageStore'
import { translate, type StringKey, type Vars } from './translate'

/**
 * Translations in a component:
 *
 *   const t = useT()
 *   <p>{t('booking.bookedBy')}</p>
 *   <p>{t('booking.nights', { count: 2 })}</p>
 *
 * Re-renders instantly when the guest switches language.
 */
export function useT(): (key: StringKey, vars?: Vars) => string {
  const language = useLanguage((s) => s.language)
  return useCallback((key: StringKey, vars?: Vars) => translate(language, key, vars), [language])
}

/** Locale for formatting dates, times and money in the guest's language. */
export function useLocale(): string {
  return formattingLocale(useLanguage((s) => s.language))
}
