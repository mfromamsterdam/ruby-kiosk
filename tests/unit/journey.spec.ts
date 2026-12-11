import { expect, test } from '@playwright/test'
import { canGoBack, nextStep } from '../../src/journey/rules'
import type { Step } from '../../src/journey/steps'
import type { Reservation } from '../../src/models/reservation'
import { SAMPLE_BOOKINGS, toReservation } from '../../src/services/mocks/sampleBookings'
import { emptySession, type SessionSnapshot } from '../../src/session/sessionStore'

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
function walk(reservation: Reservation): Step[] {
  let session: SessionSnapshot = { ...emptySession }
  let step: Step = 'intro'
  const visited: Step[] = [step]
  for (let i = 0; i < 20; i++) {
    if (step === 'findBooking') session = { ...session, reservation }
    if (step === 'greenOption') session = { ...session, greenOptionChosen: false }
    if (step === 'payment') session = { ...session, payment: { kind: 'paid', transactionId: 'TEST' } }
    if (step === 'roomKey') session = { ...session, keyCard: { kind: 'done', cards: 1 } }
    const next = nextStep(step, session)
    if (!next) break
    step = next
    visited.push(step)
  }
  return visited
}

test('city tax due (Toonen) goes through Payment', () => {
  expect(walk(sample('Toonen'))).toEqual([
    'intro', 'findBooking', 'bookingDetails', 'dataCollection', 'greenOption', 'paymentOverview', 'payment', 'roomKey', 'end',
  ])
})

test('balance due (Murphy) goes through Payment', () => {
  expect(walk(sample('Murphy'))).toContain('payment')
})

test('prepaid (Rossi) skips Payment', () => {
  expect(walk(sample('Rossi'))).toEqual([
    'intro', 'findBooking', 'bookingDetails', 'dataCollection', 'greenOption', 'paymentOverview', 'roomKey', 'end',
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
  expect(canGoBack('end', emptySession)).toBe(false)
  expect(canGoBack('findBooking', emptySession)).toBe(true)
})
