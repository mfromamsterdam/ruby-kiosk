/**
 * Countries for the Country and Nationality dropdowns.
 *
 * We store ISO codes ("NL") and let the browser translate the names
 * (Intl.DisplayNames), so the list is correct in every kiosk language
 * without keeping 15 translated lists ourselves.
 */
const CODES = `AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ
CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD
GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM
KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA
NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ
SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU
WF WS XK YE YT ZA ZM ZW`
  .split(/\s+/)
  .filter(Boolean)

export interface Option {
  value: string
  label: string
}

const cache = new Map<string, readonly Option[]>()

/** All countries, named and sorted in `locale`. */
export function countryOptions(locale: string): readonly Option[] {
  const cached = cache.get(locale)
  if (cached) return cached
  let names: Intl.DisplayNames | null = null
  try {
    names = new Intl.DisplayNames([locale, 'en'], { type: 'region' })
  } catch {
    names = null
  }
  const options = CODES.map((code) => ({ value: code, label: names?.of(code) ?? code })).sort((a, b) =>
    a.label.localeCompare(b.label, locale),
  )
  cache.set(locale, options)
  return options
}

/** Lower-case, accents removed: "Österreich" → "osterreich". */
export function simplify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

/**
 * Options matching what the guest typed. Names that start with the text come
 * first, then names with a word starting with it ("Kingdom" finds United Kingdom).
 */
export function filterOptions(options: readonly Option[], query: string): readonly Option[] {
  const q = simplify(query)
  if (!q) return options
  const starts: Option[] = []
  const words: Option[] = []
  for (const option of options) {
    const label = simplify(option.label)
    if (label.startsWith(q)) starts.push(option)
    else if (label.split(/[\s\-–(),.]+/).some((word) => word.startsWith(q)) || option.value.toLowerCase() === q) words.push(option)
  }
  return [...starts, ...words]
}
