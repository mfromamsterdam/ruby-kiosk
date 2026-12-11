import type { Entry } from './types'

/**
 * English: the source language. Every key must exist here; other languages
 * fall back to English per key until translated.
 *
 * Keys: `screen.element`. Values may contain:
 *   \n          a deliberate line break (headlines)
 *   {name}      a value filled in at runtime
 *   one/other   plural forms, chosen by {count}
 */
export const en = {
  'common.back': 'Back',
  'common.continue': 'Continue',
  'common.close': 'Close',
  'common.retry': 'Try again',
  'common.done': 'Done',

  'language.title': 'Choose your language',
  'language.other': 'Other',

  'intro.title': 'Ring to\ncheck in',
  'intro.press': 'Press',
  'intro.hint': 'Tap anywhere to start',

  'findBooking.title': 'what name is your booking under?',
  'findBooking.lastName': 'Last name',
  'findBooking.submit': 'Find booking',
  'findBooking.emptyError': 'Please enter your last name.',
  'findBooking.notFound': "We couldn't find a booking with that name.",
  'findBooking.multiple': 'We found more than one booking. Which one is yours?',

  'booking.bookedBy': 'Booked by',
  'booking.nights': { one: '{count} night', other: '{count} nights' },
  'booking.rooms': { one: '{count} room', other: '{count} rooms' },
  'booking.guests': { one: '{count} guest', other: '{count} guests' },
  'booking.dogs': { one: '{count} dog', other: '{count} dogs' },
  'booking.checkIn': 'Check-in',
  'booking.checkOut': 'Check-out',
  'booking.from': 'from {time}',
  'booking.until': 'until {time}',
  'booking.openBalance': 'Open balance:',
  'booking.breakfastNotAdded': 'Breakfast not yet added',
  'booking.breakfastIncluded': 'Breakfast included',
  'booking.continue': 'Continue check-in',
  'booking.notMine': 'Not my booking',

  'dialog.ok': 'Alright, got it',
  'dialog.balance.title': 'Open balance',
  'dialog.balance.message':
    'Here we can place a short explainer about situations where there might be an open balance which you need to pay and when during the check in you will actually pay that.',
  'dialog.balance.roomTotal': 'Room total',
  'dialog.balance.paid': 'Already paid',
  'dialog.balance.cityTax': 'City tax',
  'dialog.balance.remaining': 'Remaining to pay',
  'dialog.breakfast.title': 'Breakfast',
  'dialog.breakfast.message':
    'You currently don’t have breakfast included. Here we can tell what the guest can do if he or she actually would like to have breakfast included still. In the beginning that might mean that they need to ask an employee, but later on they can add it themselves during the check-in process.',

  'dataCollection.title': 'Your details',

  'greenOption.title': 'Skip cleaning,\nhelp the planet?',
  'greenOption.yes': 'Yes, skip cleaning',
  'greenOption.no': 'No thanks',

  'paymentOverview.title': 'Payment overview',
  'paymentOverview.total': 'Total to pay',
  'paymentOverview.nothingDue': 'Everything is already paid.',
  'paymentOverview.pay': 'Pay {amount}',

  'payment.title': 'Hold your card\nnear the terminal',
  'payment.processing': 'Processing payment…',
  'payment.declined': 'Your payment was declined.',
  'payment.cancelled': 'The payment was cancelled.',
  'payment.approved': 'Payment successful',

  'roomKey.title': 'Place a key card\non the reader',
  'roomKey.encoding': 'Preparing your key…',
  'roomKey.failed': 'Something went wrong with the key card.',
  'roomKey.done': 'Your key is ready',
  'roomKey.room': 'Room {room}',

  'end.title': 'Enjoy your stay,\n{name}',

  'idle.title': 'Are you still there?',
  'idle.message': "For your privacy, we'll start over soon.",
  'idle.stay': "I'm still here",
} as const satisfies Record<string, Entry>

export type StringKey = keyof typeof en
