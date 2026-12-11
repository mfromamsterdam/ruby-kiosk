import type { KeyCardService, PaymentService, ReservationService, Services } from '../contracts'
import { simulateDelay, useDemo } from './demoStore'
import { SAMPLE_BOOKINGS, toReservation } from './sampleBookings'

/** Case- and accent-insensitive name match ("toonen" finds "Toonen"). */
function sameName(a: string, b: string): boolean {
  return a.localeCompare(b, undefined, { sensitivity: 'base' }) === 0
}

export const mockReservations: ReservationService = {
  async search(lastName) {
    await simulateDelay(400)
    const query = lastName.trim()
    if (!query) return []
    return SAMPLE_BOOKINGS.filter((s) => sameName(s.lastName, query)).map((s) => toReservation(s))
  },
}

/** Pretends to be the card terminal. Outcome is set in the demo panel. */
export const mockPayments: PaymentService = {
  async charge() {
    await simulateDelay(2500) // guest holds card to terminal, terminal talks to the bank
    switch (useDemo.getState().paymentOutcome) {
      case 'approve':
        return { kind: 'approved', transactionId: `SIM-${Math.floor(100000 + Math.random() * 900000)}` }
      case 'decline':
        return { kind: 'declined' }
      case 'cancel':
        return { kind: 'cancelled' }
    }
  },
}

/** Pretends to be the key card encoder. Outcome is set in the demo panel. */
export const mockKeyCards: KeyCardService = {
  async encode(_roomNumber, cards, onProgress) {
    const steps = 10
    for (let step = 1; step <= steps; step++) {
      await simulateDelay(250)
      // A failure happens halfway, like a card pulled away too early.
      if (useDemo.getState().keyCardOutcome === 'fail' && step === steps / 2) return { kind: 'failed' }
      onProgress(step / steps)
    }
    return { kind: 'success', cards }
  },
}

export const mockServices: Services = {
  reservations: mockReservations,
  payments: mockPayments,
  keyCards: mockKeyCards,
}
