import type { Cents } from '../models/money'
import type { Reservation } from '../models/reservation'

/*
 * What the kiosk needs from the outside world. Each contract has a mock
 * (services/mocks) for now. A real hotel system, card terminal or key
 * encoder (web API, or a native plugin via Capacitor later) replaces the
 * mock without any screen changing.
 */

export interface ReservationService {
  /** All bookings that match a last name, for arrival today. */
  search(lastName: string): Promise<Reservation[]>
}

export type PaymentResult =
  | { kind: 'approved'; transactionId: string }
  | { kind: 'declined' }
  | { kind: 'cancelled' }

export interface PaymentService {
  /** Ask the card terminal to charge an amount. Resolves when the guest is done. */
  charge(amountCents: Cents): Promise<PaymentResult>
}

export type KeyCardResult = { kind: 'success'; cards: number } | { kind: 'failed' }

export interface KeyCardService {
  /** Encode key cards for a room. `onProgress` reports 0…1 while encoding. */
  encode(roomNumber: string, cards: number, onProgress: (progress: number) => void): Promise<KeyCardResult>
}

export interface Services {
  reservations: ReservationService
  payments: PaymentService
  keyCards: KeyCardService
}
