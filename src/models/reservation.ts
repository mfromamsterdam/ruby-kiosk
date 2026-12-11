import type { Cents } from './money'

/** A hotel booking as the kiosk needs it. Plain data: no screen logic. */
export interface Reservation {
  /** Booking reference, e.g. "RB-48213". */
  readonly id: string
  readonly bookerFirstName: string
  readonly bookerLastName: string
  readonly checkIn: Date
  readonly checkOut: Date
  readonly rooms: number
  readonly guests: number
  /** Dogs travelling along (Figma: "1 dog"). */
  readonly pets: number
  readonly roomNumber: string
  /** Room category as the hotel system names it, e.g. "Loft room". */
  readonly roomType: string
  /** Room price for the whole stay. */
  readonly totalCents: Cents
  /** Already paid when booking. */
  readonly paidCents: Cents
  readonly cityTaxCents: Cents
  readonly breakfastIncluded: boolean
  readonly isBusiness: boolean
}

export function fullName(reservation: Reservation): string {
  return `${reservation.bookerFirstName} ${reservation.bookerLastName}`
}

export function nights(reservation: Reservation): number {
  const day = 24 * 60 * 60 * 1000
  const start = Date.UTC(reservation.checkIn.getFullYear(), reservation.checkIn.getMonth(), reservation.checkIn.getDate())
  const end = Date.UTC(reservation.checkOut.getFullYear(), reservation.checkOut.getMonth(), reservation.checkOut.getDate())
  return Math.max(1, Math.round((end - start) / day))
}

/** What the guest still has to pay at the kiosk for the booking itself. */
export function outstandingCents(reservation: Reservation): Cents {
  return Math.max(0, reservation.totalCents + reservation.cityTaxCents - reservation.paidCents)
}
