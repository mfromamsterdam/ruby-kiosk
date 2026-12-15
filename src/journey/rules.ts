import { billingProblems, hasSignature, personalProblems } from '../models/guest'
import { isPaymentRequired, MAX_KEY_CARDS, type SessionSnapshot } from '../session/sessionStore'
import type { Step } from './steps'

/**
 * The "prototype wiring" of the app, in one place.
 *
 * Screens never decide where to go next. They update the session and call
 * `advance()`; these rules decide what comes after. Every conditional path
 * in the flow lives here (see docs/journeys.md). Pure functions: easy to test.
 */

/** The step after `step`, or null if the guest can't move on yet. */
export function nextStep(step: Step, session: SessionSnapshot): Step | null {
  switch (step) {
    case 'screensaver':
      return 'intro'
    case 'intro':
      return 'findBooking'
    case 'findBooking':
      return session.reservation ? 'bookingDetails' : null
    case 'bookingDetails':
      return 'billing'
    case 'billing':
      // Everything required on Billing must be filled in (the screen shows what's missing).
      return Object.keys(billingProblems(session.guest)).length === 0 ? 'aboutYou' : null
    case 'aboutYou':
      // Nationality, a real date of birth and a signature.
      return Object.keys(personalProblems(session.guest)).length === 0 && hasSignature(session.guest) ? 'greenOption' : null
    case 'greenOption':
      return session.greenOptionChosen === null ? null : 'paymentOverview'
    case 'paymentOverview':
      // Flowchart: overview → payment when money is due, otherwise straight to room key.
      return isPaymentRequired(session) ? 'payment' : 'roomKey'
    case 'payment':
      return session.payment.kind === 'paid' ? 'roomKey' : null
    case 'roomKey':
      // After the first card: "Need another room key?". After the second: straight to the key screen.
      if (session.keyCard.kind !== 'done') return null
      return session.keysMade >= MAX_KEY_CARDS ? 'end' : 'anotherKey'
    case 'anotherKey':
      if (session.wantsAnotherKey === null) return null
      return session.wantsAnotherKey && session.keysMade < MAX_KEY_CARDS ? 'roomKey' : 'end'
    case 'end':
      return null
  }
}

/** Whether the back button is available on `step`. */
export function canGoBack(step: Step, session: SessionSnapshot): boolean {
  switch (step) {
    case 'screensaver':
    case 'intro':
    case 'end':
    case 'roomKey': // once a key is being made, the check-in is committed
    case 'anotherKey':
      return false
    case 'payment':
      return session.payment.kind !== 'processing' && session.payment.kind !== 'paid'
    default:
      return true
  }
}
