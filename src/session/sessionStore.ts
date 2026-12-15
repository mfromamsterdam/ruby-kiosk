import { create } from 'zustand'
import type { Cents } from '../models/money'
import { emptyGuest, type GuestDetails } from '../models/guest'
import { outstandingCents, type Reservation } from '../models/reservation'

export type PaymentStatus =
  | { kind: 'notStarted' }
  | { kind: 'processing' }
  | { kind: 'paid'; transactionId: string }
  | { kind: 'declined' }
  | { kind: 'cancelled' }

export type KeyCardStatus =
  | { kind: 'notStarted' }
  | { kind: 'encoding'; progress: number }
  | { kind: 'done'; cards: number }
  | { kind: 'failed' }

/** The data JourneyRules look at. A plain snapshot, easy to test. */
export interface SessionSnapshot {
  reservation: Reservation | null
  guest: GuestDetails
  /** null = not answered yet */
  greenOptionChosen: boolean | null
  payment: PaymentStatus
  /** The key card being encoded right now (one card per round on the encoder). */
  keyCard: KeyCardStatus
  /** Key cards made so far (0 … MAX_KEY_CARDS). */
  keysMade: number
  /** "Need another room key?": null = not answered yet. */
  wantsAnotherKey: boolean | null
}

/** A guest can make at most this many key cards at the kiosk (Figma: "I need another key" once). */
export const MAX_KEY_CARDS = 2

interface SessionActions {
  setReservation: (reservation: Reservation | null) => void
  updateGuest: (changes: Partial<GuestDetails>) => void
  setGreenOption: (skipCleaning: boolean) => void
  setPayment: (payment: PaymentStatus) => void
  setKeyCard: (keyCard: KeyCardStatus) => void
  /** One key card is done: count it. */
  addKeyMade: () => void
  /** Answer to "Need another room key?". Yes starts a fresh round on the encoder. */
  setWantsAnotherKey: (wants: boolean) => void
  /** Wipe all guest data. Called on restart and idle timeout. */
  reset: () => void
}

export const emptySession: SessionSnapshot = {
  reservation: null,
  guest: emptyGuest,
  greenOptionChosen: null,
  payment: { kind: 'notStarted' },
  keyCard: { kind: 'notStarted' },
  keysMade: 0,
  wantsAnotherKey: null,
}

/**
 * Everything we know about the guest currently at the kiosk.
 * Memory only: never written to storage. Wiped after every guest.
 */
export const useSession = create<SessionSnapshot & SessionActions>()((set) => ({
  ...emptySession,
  // A (new) booking starts with fresh guest details, named after the booker.
  setReservation: (reservation) =>
    set({
      reservation,
      guest: reservation
        ? { ...emptyGuest, firstName: reservation.bookerFirstName, lastName: reservation.bookerLastName }
        : emptyGuest,
    }),
  updateGuest: (changes) => set((state) => ({ guest: { ...state.guest, ...changes } })),
  setGreenOption: (skipCleaning) => set({ greenOptionChosen: skipCleaning }),
  setPayment: (payment) => set({ payment }),
  setKeyCard: (keyCard) => set({ keyCard }),
  addKeyMade: () => set((state) => ({ keysMade: Math.min(state.keysMade + 1, MAX_KEY_CARDS) })),
  setWantsAnotherKey: (wants) =>
    set(wants ? { wantsAnotherKey: true, keyCard: { kind: 'notStarted' } } : { wantsAnotherKey: false }),
  reset: () => set(emptySession),
}))

/** What the guest has to pay at the kiosk. Later: add extras, subtract green-option credit. */
export function amountDueCents(session: SessionSnapshot): Cents {
  return session.reservation ? outstandingCents(session.reservation) : 0
}

export function isPaymentRequired(session: SessionSnapshot): boolean {
  return amountDueCents(session) > 0
}
