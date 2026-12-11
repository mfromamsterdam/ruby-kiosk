import { expect, test } from '@playwright/test'
import { countryOptions, filterOptions } from '../../src/i18n/countries'
import { dateOfBirthProblem, isValidEmail } from '../../src/models/guest'

const today = new Date(2026, 11, 11)

test('date of birth: real dates only, not in the future', () => {
  expect(dateOfBirthProblem({ day: '12', month: '04', year: '1973' }, today)).toBeNull()
  expect(dateOfBirthProblem({ day: '29', month: '02', year: '2000' }, today)).toBeNull() // leap year
  expect(dateOfBirthProblem({ day: '29', month: '02', year: '2001' }, today)).toBe('invalid')
  expect(dateOfBirthProblem({ day: '31', month: '04', year: '1990' }, today)).toBe('invalid')
  expect(dateOfBirthProblem({ day: '12', month: '04', year: '197' }, today)).toBe('invalid')
  expect(dateOfBirthProblem({ day: '01', month: '01', year: '2030' }, today)).toBe('future')
  expect(dateOfBirthProblem({ day: '', month: '', year: '' }, today)).toBe('required')
})

test('email check', () => {
  expect(isValidEmail('mark@example.com')).toBe(true)
  expect(isValidEmail(' mark@example.nl ')).toBe(true)
  expect(isValidEmail('mark@example')).toBe(false)
  expect(isValidEmail('mark example.com')).toBe(false)
})

test('country search narrows the list, names start-matches first', () => {
  const countries = countryOptions('en-GB')
  expect(countries.length).toBeGreaterThan(240)
  expect(filterOptions(countries, 'neth')[0]?.value).toBe('NL')
  expect(filterOptions(countries, 'kingdom').map((c) => c.value)).toContain('GB')
  expect(filterOptions(countries, 'zz')).toHaveLength(0)
})

test('country names follow the kiosk language and ignore accents', () => {
  const german = countryOptions('de-DE')
  expect(german.find((c) => c.value === 'NL')?.label).toBe('Niederlande')
  expect(filterOptions(german, 'osterr')[0]?.value).toBe('AT') // Österreich
})
