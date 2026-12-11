/** Who the invoice is addressed to. null = not chosen yet. */
export type InvoiceFor = 'myself' | 'company'

/** A date of birth as typed: three parts, each may still be incomplete. */
export interface DateParts {
  day: string
  month: string
  year: string
}

/** One finger stroke on the signature pad, in pad pixels (740 × 526). */
export type SignatureStroke = ReadonlyArray<{ readonly x: number; readonly y: number }>

/**
 * A signature is kept as the lines drawn, not as an image, so its colour
 * and thickness can still be changed after signing.
 */
export interface Signature {
  strokes: readonly SignatureStroke[]
  /** A key of SIGNATURE_INKS. */
  ink: SignatureInk
  /** Line thickness in pad pixels. */
  width: SignatureWidth
}

export const SIGNATURE_INKS = ['white', 'blue', 'mint', 'yellow', 'lavender'] as const
export type SignatureInk = (typeof SIGNATURE_INKS)[number]
export const SIGNATURE_WIDTHS = [1, 4, 8] as const
export type SignatureWidth = (typeof SIGNATURE_WIDTHS)[number]

/** What the guest enters during Data collection (Billing + About you + signature). */
export interface GuestDetails {
  firstName: string
  lastName: string
  /** True once the guest chose "Change name": the name shows as two fields. */
  nameChanged: boolean
  email: string
  invoiceFor: InvoiceFor | null
  companyName: string
  vatNumber: string
  /** Billing address. Country is an ISO code, e.g. "NL". */
  country: string
  postalCode: string
  city: string
  street: string
  houseNumber: string
  /** ISO country code, e.g. "NL". */
  nationality: string
  dateOfBirth: DateParts
  signature: Signature | null
}

export const emptyGuest: GuestDetails = {
  firstName: '',
  lastName: '',
  nameChanged: false,
  email: '',
  invoiceFor: null,
  companyName: '',
  vatNumber: '',
  country: '',
  postalCode: '',
  city: '',
  street: '',
  houseNumber: '',
  nationality: '',
  dateOfBirth: { day: '', month: '', year: '' },
  signature: null,
}

/* ── Checks (pure, used by screens and journey rules) ── */

export type BillingField =
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'invoiceFor'
  | 'companyName'
  | 'country'
  | 'postalCode'
  | 'city'
  | 'street'
  | 'houseNumber'

export type BillingProblem = 'required' | 'invalidEmail'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function isValidEmail(email: string): boolean {
  return EMAIL.test(email.trim())
}

/** Everything still wrong on the Billing screen, field by field (empty = ready). */
export function billingProblems(guest: GuestDetails): Partial<Record<BillingField, BillingProblem>> {
  const problems: Partial<Record<BillingField, BillingProblem>> = {}
  const required = (field: BillingField, value: string) => {
    if (!value.trim()) problems[field] = 'required'
  }
  required('firstName', guest.firstName)
  required('lastName', guest.lastName)
  if (!guest.email.trim()) problems.email = 'required'
  else if (!isValidEmail(guest.email)) problems.email = 'invalidEmail'
  if (!guest.invoiceFor) problems.invoiceFor = 'required'
  if (guest.invoiceFor === 'company') required('companyName', guest.companyName)
  if (guest.invoiceFor) {
    required('country', guest.country)
    required('postalCode', guest.postalCode)
    required('city', guest.city)
    required('street', guest.street)
    required('houseNumber', guest.houseNumber)
  }
  return problems
}

export type DateProblem = 'required' | 'invalid' | 'future'

/** Checks a typed date of birth. `today` is passed in so tests are stable. */
export function dateOfBirthProblem(parts: DateParts, today: Date = new Date()): DateProblem | null {
  if (!parts.day && !parts.month && !parts.year) return 'required'
  if (parts.day.length === 0 || parts.month.length === 0 || parts.year.length !== 4) return 'invalid'
  const day = Number(parts.day)
  const month = Number(parts.month)
  const year = Number(parts.year)
  const date = new Date(year, month - 1, day)
  const exists = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
  if (!exists || year < 1900) return 'invalid'
  if (date > today) return 'future'
  return null
}

export type PersonalField = 'nationality' | 'dateOfBirth'

export function personalProblems(guest: GuestDetails, today: Date = new Date()): Partial<Record<PersonalField, string>> {
  const problems: Partial<Record<PersonalField, string>> = {}
  if (!guest.nationality) problems.nationality = 'required'
  const date = dateOfBirthProblem(guest.dateOfBirth, today)
  if (date) problems.dateOfBirth = date
  return problems
}

export function hasSignature(guest: GuestDetails): boolean {
  return (guest.signature?.strokes.length ?? 0) > 0
}
