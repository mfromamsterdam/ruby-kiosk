import type { Reservation } from '../../models/reservation'

/**
 * Sample bookings for the mock hotel system. Dates are relative to today
 * (`checkInInDays: 0` = arriving today), so they always work when testing.
 * Amounts are in cents.
 */
export interface SampleBooking {
  reference: string
  /** What this booking demonstrates (shown in the demo panel). */
  scenario: string
  firstName: string
  lastName: string
  checkInInDays: number
  nights: number
  rooms: number
  guests: number
  pets: number
  roomNumber: string
  /** Room category from the hotel system, e.g. "Loft room" (Figma: payment overview). */
  roomType: string
  total: number
  paid: number
  cityTax: number
  breakfastIncluded: boolean
  isBusiness: boolean
}

export const SAMPLE_BOOKINGS: readonly SampleBooking[] = [
  {
    reference: 'RB-10582',
    scenario: 'Main test case: room paid, €40 city tax due, breakfast not added, 1 dog (Figma 07 + 10)',
    firstName: 'Mark', lastName: 'Toonen',
    checkInInDays: 0, nights: 2, rooms: 1, guests: 2, pets: 1, roomNumber: '404', roomType: 'Loft room',
    total: 45600, paid: 45600, cityTax: 4000, breakfastIncluded: false, isBusiness: false,
  },
  {
    reference: 'RB-48213',
    scenario: 'Room partly paid, €40 due, breakfast not added (Figma 02)',
    firstName: 'Anna', lastName: 'Murphy',
    checkInInDays: 0, nights: 2, rooms: 1, guests: 2, pets: 0, roomNumber: '412', roomType: 'Medium room',
    total: 23000, paid: 20000, cityTax: 1000, breakfastIncluded: false, isBusiness: false,
  },
  {
    reference: 'RB-51907',
    scenario: 'Room paid, only city tax due, breakfast included',
    firstName: 'Lukas', lastName: 'Becker',
    checkInInDays: 0, nights: 1, rooms: 1, guests: 1, pets: 0, roomNumber: '207', roomType: 'Small room',
    total: 18900, paid: 18900, cityTax: 960, breakfastIncluded: true, isBusiness: true,
  },
  {
    reference: 'RB-60342',
    scenario: 'Fully prepaid, nothing due: skips Payment',
    firstName: 'Giulia', lastName: 'Rossi',
    checkInInDays: 0, nights: 3, rooms: 1, guests: 2, pets: 0, roomNumber: '518', roomType: 'Large room',
    total: 54000, paid: 56400, cityTax: 2400, breakfastIncluded: true, isBusiness: false,
  },
  {
    reference: 'RB-70115',
    scenario: 'Same last name as RB-70116: guest has to pick',
    firstName: 'Eva', lastName: 'Jansen',
    checkInInDays: 0, nights: 1, rooms: 1, guests: 1, pets: 0, roomNumber: '301', roomType: 'Medium room',
    total: 14500, paid: 0, cityTax: 725, breakfastIncluded: false, isBusiness: false,
  },
  {
    reference: 'RB-70116',
    scenario: 'Same last name as RB-70115: guest has to pick',
    firstName: 'Pieter', lastName: 'Jansen',
    checkInInDays: 0, nights: 4, rooms: 2, guests: 4, pets: 0, roomNumber: '302', roomType: 'Loft room',
    total: 98000, paid: 98000, cityTax: 5800, breakfastIncluded: true, isBusiness: false,
  },
  {
    reference: 'RB-80021',
    scenario: 'Arrives tomorrow: early arrival case (rules to be designed)',
    firstName: 'Tom', lastName: 'Walker',
    checkInInDays: 1, nights: 2, rooms: 1, guests: 1, pets: 0, roomNumber: '110', roomType: 'Small room',
    total: 31000, paid: 31000, cityTax: 1000, breakfastIncluded: false, isBusiness: true,
  },
]

/** Turn a sample into a Reservation. Hotel times from the designs: in from 3 pm, out until 11 am. */
export function toReservation(sample: SampleBooking, today: Date = new Date()): Reservation {
  const arrival = new Date(today.getFullYear(), today.getMonth(), today.getDate() + sample.checkInInDays, 15)
  const departure = new Date(arrival.getFullYear(), arrival.getMonth(), arrival.getDate() + sample.nights, 11)
  return {
    id: sample.reference,
    bookerFirstName: sample.firstName,
    bookerLastName: sample.lastName,
    checkIn: arrival,
    checkOut: departure,
    rooms: sample.rooms,
    guests: sample.guests,
    pets: sample.pets,
    roomNumber: sample.roomNumber,
    roomType: sample.roomType,
    totalCents: sample.total,
    paidCents: sample.paid,
    cityTaxCents: sample.cityTax,
    breakfastIncluded: sample.breakfastIncluded,
    isBusiness: sample.isBusiness,
  }
}
