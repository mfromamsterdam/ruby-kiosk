# Localisation

## Languages

15 in the picker (Figma order): English, Deutsch, Italiano, Español, Français, Português, Nederlands, Dansk, Polski,
Türkçe, Svenska, 日本語, Čeština, 한국어, 中文.

Quick picks (Intro flags and the top-bar menu): English, Deutsch, Italiano, in that order, like the full sheet.
When another language is chosen, it replaces the third one, so the chosen language is always visible (`quickPicks`).

| Status | Languages |
|---|---|
| Translated (drafts, need native review) | English, German, Italian |
| Selectable, show English for now | Japanese, Korean, Chinese |
| Selectable, fall back to English per text | all others |

## Where texts live

`src/i18n/strings/en.ts` is the source: every key lives there. `de.ts` and `it.ts` translate it. TypeScript checks the
keys, and a test fails if German or Italian miss one.

Keys: `screen.element`. Values may contain `\n` (deliberate line break), `{name}` placeholders, and plural forms
`{ one: '{count} night', other: '{count} nights' }`.

## In a component

```tsx
const t = useT()
t('booking.bookedBy')                 // "Booked by"
t('booking.nights', { count: 2 })     // "2 nights"
t('booking.from', { time: '3pm' })    // "from 3pm"
```

Language switches instantly and is independent of the iPad's language. It resets to English for each new guest.
Dates/times: `i18n/format.ts` ("Mo 20 Jul", "3pm" in English, as in Figma). Money: `formatMoney` ("€40", "40 €").

## Adding a language

1. Create `src/i18n/strings/<code>.ts` (copy `de.ts`), translate.
2. Register it in `TABLES` in `src/i18n/translate.ts`.
3. For ja/ko/zh: remove it from `contentLanguage()` in `languages.ts`.
4. Check font coverage (`docs/design-system.md`).
