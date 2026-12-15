import { expect, test } from '@playwright/test'
import { canGoBack, nextStep } from '../../src/journey/rules'
import { idleBehaviour, journeyProgress, topBarItems, type Step } from '../../src/journey/steps'
import type { Reservation } from '../../src/models/reservation'
import { SAMPLE_BOOKINGS, toReservation } from '../../src/services/mocks/sampleBookings'
import { emptyGuest, type GuestDetails } from '../../src/models/guest'
import { emptySession, MAX_KEY_CARDS, type SessionSnapshot } from '../../src/session/sessionStore'

/** A guest who filled in Billing and About you, and signed. */
const completeGuest: GuestDetails = {
  ...emptyGuest,
  firstName: 'Mark',
  lastName: 'Toonen',
  email: 'mark@example.com',
  invoiceFor: 'myself',
  country: 'NL',
  postalCode: '1011 AB',
  city: 'Amsterdam',
  street: 'Damrak',
  houseNumber: '1',
  nationality: 'NL',
  dateOfBirth: { day: '12', month: '04', year: '1985' },
  signature: { strokes: [[{ x: 1, y: 1 }, { x: 20, y: 20 }]], ink: 'white', width: 4 },
}

/*
 * The most important tests: each sample guest must pass through exactly the
 * screens the flowchart says. If a change breaks a path, these fail.
 */

function sample(lastName: string): Reservation {
  const found = SAMPLE_BOOKINGS.find((s) => s.lastName === lastName)
  if (!found) throw new Error(`No sample booking for ${lastName}`)
  return toReservation(found)
}

/** Walk a guest through the flow, doing what each screen would do. */
function walk(reservation: Reservation, { anotherKey = false } = {}): Step[] {
  let session: SessionSnapshot = { ...emptySession }
  let step: Step = 'screensaver'
  const visited: Step[] = [step]
  for (let i = 0; i < 20; i++) {
    if (step === 'findBooking') session = { ...session, reservation }
    if (step === 'billing' || step === 'aboutYou') session = { ...session, guest: completeGuest }
    if (step === 'greenOption') session = { ...session, greenOptionChosen: false }
    if (step === 'payment') session = { ...session, payment: { kind: 'paid', transactionId: 'TEST' } }
    if (step === 'roomKey') session = { ...session, keyCard: { kind: 'done', cards: 1 }, keysMade: session.keysMade + 1 }
    if (step === 'anotherKey')
      session = anotherKey
        ? { ...session, wantsAnotherKey: true, keyCard: { kind: 'notStarted' } }
        : { ...session, wantsAnotherKey: false }
    const next = nextStep(step, session)
    if (!next) break
    step = next
    visited.push(step)
  }
  return visited
}

test('city tax due (Toonen) goes through Payment', () => {
  expect(walk(sample('Toonen'))).toEqual([
    'screensaver', 'intro', 'findBooking', 'bookingDetails', 'billing', 'aboutYou', 'greenOption', 'paymentOverview', 'payment', 'roomKey', 'anotherKey', 'end',
  ])
})

test('balance due (Murphy) goes through Payment', () => {
  expect(walk(sample('Murphy'))).toContain('payment')
})

test('prepaid (Rossi) skips Payment', () => {
  expect(walk(sample('Rossi'))).toEqual([
    'screensaver', 'intro', 'findBooking', 'bookingDetails', 'billing', 'aboutYou', 'greenOption', 'paymentOverview', 'roomKey', 'anotherKey', 'end',
  ])
})

test('cannot leave Find booking without a booking', () => {
  expect(nextStep('findBooking', emptySession)).toBeNull()
})

test('cannot leave Payment until paid', () => {
  const session = { ...emptySession, reservation: sample('Toonen') }
  expect(nextStep('payment', { ...session, payment: { kind: 'declined' } })).toBeNull()
  expect(nextStep('payment', { ...session, payment: { kind: 'paid', transactionId: 'T' } })).toBe('roomKey')
})

test('green option must be answered', () => {
  expect(nextStep('greenOption', emptySession)).toBeNull()
  expect(nextStep('greenOption', { ...emptySession, greenOptionChosen: true })).toBe('paymentOverview')
})

test('no back button after paying, on Room key, Intro or End', () => {
  const paid = { ...emptySession, payment: { kind: 'paid', transactionId: 'T' } } as const
  expect(canGoBack('payment', paid)).toBe(false)
  expect(canGoBack('roomKey', emptySession)).toBe(false)
  expect(canGoBack('intro', emptySession)).toBe(false)
  expect(canGoBack('screensaver', emptySession)).toBe(false)
  expect(canGoBack('end', emptySession)).toBe(false)
  expect(canGoBack('findBooking', emptySession)).toBe(true)
})

test('Billing needs all required details', () => {
  const session = { ...emptySession, guest: completeGuest }
  expect(nextStep('billing', session)).toBe('aboutYou')
  expect(nextStep('billing', { ...session, guest: { ...completeGuest, email: 'mark@' } })).toBeNull()
  expect(nextStep('billing', { ...session, guest: { ...completeGuest, invoiceFor: null } })).toBeNull()
  expect(nextStep('billing', { ...session, guest: { ...completeGuest, invoiceFor: 'company' } })).toBeNull() // no company name
  expect(nextStep('billing', { ...session, guest: { ...completeGuest, invoiceFor: 'company', companyName: 'Ruby' } })).toBe('aboutYou')
})

test('About you needs nationality, a real date of birth and a signature', () => {
  const session = { ...emptySession, guest: completeGuest }
  expect(nextStep('aboutYou', session)).toBe('greenOption')
  expect(nextStep('aboutYou', { ...session, guest: { ...completeGuest, signature: null } })).toBeNull()
  expect(nextStep('aboutYou', { ...session, guest: { ...completeGuest, nationality: '' } })).toBeNull()
  expect(
    nextStep('aboutYou', { ...session, guest: { ...completeGuest, dateOfBirth: { day: '31', month: '02', year: '1990' } } }),
  ).toBeNull()
})

test('a tap on the screensaver opens the bell screen', () => {
  expect(nextStep('screensaver', emptySession)).toBe('intro')
})

test('walking away: warning during a check-in and on End, quietly back from the bell, nothing on the screensaver', () => {
  expect(idleBehaviour('screensaver')).toBe('none')
  expect(idleBehaviour('intro')).toBe('quiet')
  for (const step of ['findBooking', 'bookingDetails', 'billing', 'aboutYou', 'greenOption', 'paymentOverview', 'payment', 'roomKey', 'end'] as const) {
    expect(idleBehaviour(step)).toBe('warn')
  }
})

test('the progress line fills up screen by screen', () => {
  const steps = ['findBooking', 'bookingDetails', 'billing', 'aboutYou', 'greenOption', 'paymentOverview', 'payment', 'roomKey', 'end'] as const
  const values = steps.map(journeyProgress)
  for (let i = 1; i < values.length; i++) expect(values[i]!).toBeGreaterThan(values[i - 1]!)
  expect(journeyProgress('end')).toBe(1)
  expect(journeyProgress('intro')).toBe(0)
})

test('Booking details has back, language and close, like Find booking', () => {
  expect(topBarItems('bookingDetails')).toEqual(['back', 'language', 'close'])
  expect(topBarItems('findBooking')).toEqual(['back', 'language', 'close'])
})

test('room key: after the first card the guest may ask for one more, then straight to the key screen', () => {
  expect(walk(sample('Rossi'), { anotherKey: true }).slice(-5)).toEqual(['paymentOverview', 'roomKey', 'anotherKey', 'roomKey', 'end'])
})

test('Need another room key? must be answered, and there are never more than two cards', () => {
  const oneKey = { ...emptySession, keyCard: { kind: 'done', cards: 1 }, keysMade: 1 } as const
  expect(nextStep('roomKey', { ...emptySession, keyCard: { kind: 'encoding', progress: 0.5 } })).toBeNull()
  expect(nextStep('roomKey', oneKey)).toBe('anotherKey')
  expect(nextStep('anotherKey', oneKey)).toBeNull()
  expect(nextStep('anotherKey', { ...oneKey, wantsAnotherKey: false })).toBe('end')
  expect(nextStep('anotherKey', { ...oneKey, wantsAnotherKey: true })).toBe('roomKey')
  expect(nextStep('roomKey', { ...oneKey, keysMade: MAX_KEY_CARDS })).toBe('end')
  expect(nextStep('anotherKey', { ...oneKey, keysMade: MAX_KEY_CARDS, wantsAnotherKey: true })).toBe('end')
})

test('no back on Need another room key?; the key screens keep language and close', () => {
  expect(canGoBack('anotherKey', emptySession)).toBe(false)
  expect(topBarItems('anotherKey')).toEqual(['language', 'close'])
  expect(topBarItems('end')).toEqual(['language', 'close'])
  expect(journeyProgress('anotherKey')).toBe(journeyProgress('roomKey'))
})
