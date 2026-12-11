import { contentLanguage, formattingLocale, type Language } from './languages'
import { de } from './strings/de'
import { en, type StringKey } from './strings/en'
import { it } from './strings/it'
import type { Entry } from './strings/types'

export type { StringKey }
export type Vars = Record<string, string | number>

const TABLES: Partial<Record<Language, Partial<Record<StringKey, Entry>>>> = { en, de, it }

/**
 * Translated text for `key` in `language`, with {placeholders} filled in.
 * Falls back to English when a language or a single key isn't translated.
 * Plural entries pick "one"/"other" from `vars.count`.
 */
export function translate(language: Language, key: StringKey, vars: Vars = {}): string {
  const content = contentLanguage(language)
  const entry: Entry = TABLES[content]?.[key] ?? en[key]
  const template = typeof entry === 'string' ? entry : pluralForm(entry, content, vars)
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = vars[name]
    return value === undefined ? match : String(value)
  })
}

function pluralForm(entry: { one: string; other: string }, language: Language, vars: Vars): string {
  const count = typeof vars.count === 'number' ? vars.count : Number(vars.count ?? 0)
  const category = new Intl.PluralRules(formattingLocale(language)).select(count)
  return category === 'one' ? entry.one : entry.other
}

/** Whether a language has any of its own translations yet. */
export function hasTranslations(language: Language): boolean {
  return TABLES[language] !== undefined
}

export const ALL_KEYS = Object.keys(en) as StringKey[]
