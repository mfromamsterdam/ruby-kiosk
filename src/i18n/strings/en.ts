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
  'common.scrollDown': 'Scroll down',

  'language.title': 'Choose your language',
  'language.other': 'Other',

  'screensaver.hint': 'Touch the screen to check in',
  'intro.title': 'Ring to\ncheck in', // stays English in every language: see ENGLISH_ONLY_KEYS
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

  'data.steps.billing': 'Billing',
  'data.steps.aboutYou': 'About you',
  'data.mainGuest': 'Main Guest',
  'data.required': 'Please fill this in.',
  'data.chooseOne': 'Please choose one.',
  'data.noResults': 'No matches',

  'billing.title': 'First things first',
  'billing.guestName': 'Guest name',
  'billing.editName': 'Change name',
  'billing.firstName': 'First name',
  'billing.lastName': 'Last name',
  'billing.email': 'Email address',
  'billing.emailHelper': 'Only used for administrative purposes.',
  'billing.emailInvalid': 'Please check your email address.',
  'billing.invoiceFor': 'The invoice is for',
  'billing.myself': 'Myself',
  'billing.company': 'A company',
  'billing.companyName': 'Company name',
  'billing.vat': 'VAT',
  'billing.optional': '(Optional)',
  'billing.address': 'Billing address',
  'billing.country': 'Country',
  'billing.selectCountry': 'Select country',
  'billing.postalCode': 'Postal code',
  'billing.city': 'City',
  'billing.street': 'Street',
  'billing.number': 'Number',

  'changeName.title': 'Change guest’s name?',
  'changeName.message': 'Changing your name means you’ll need to enter all registration related details again. This can’t be undone.',
  'changeName.keep': 'Keep current name',
  'changeName.change': 'Change name',

  'aboutYou.title': 'A little about you',
  'aboutYou.nationality': 'Nationality',
  'aboutYou.selectNationality': 'Select country',
  'aboutYou.dateOfBirth': 'Date of birth',
  'aboutYou.day': 'DD',
  'aboutYou.month': 'MM',
  'aboutYou.year': 'YYYY',
  'aboutYou.dateInvalid': 'This date doesn’t exist. Please check it.',
  'aboutYou.dateFuture': 'This date is in the future.',
  'aboutYou.continue': 'Continue to signature',

  'signature.title': 'Signature from {name}',
  'signature.placeholder': 'Sign here, {name}',
  'signature.empty': 'Please sign here first',
  'signature.confirmNote': 'By signing, you confirm that all guest details are correct and complete.',
  'signature.submit': 'Confirm & submit',
  'signature.pad': 'Signature',
  'signature.thickness': 'Line thickness',
  'signature.reset': 'Start over',
  'signature.ink.white': 'White',
  'signature.ink.blue': 'Blue',
  'signature.ink.mint': 'Mint',
  'signature.ink.yellow': 'Yellow',
  'signature.ink.lavender': 'Lavender',

  'greenOption.title': 'Make a toast,\nnot the bed.',
  'greenOption.yes': 'Swap cleaning for a free drink',
  'greenOption.no': 'Keep daily room cleaning',

  'paymentOverview.title': 'Payment details',
  'paymentOverview.remaining': 'Remaining to pay',
  'paymentOverview.continue': 'Continue to payment',
  'paymentOverview.nothingDue': 'Nothing left to pay',
  'paymentOverview.totalCharges': 'Total charges',
  'paymentOverview.alreadyPaid': 'Already paid',
  'paymentOverview.roomCharges': 'Room charges',
  'paymentOverview.roomLine': '{room} ({nights})',
  'paymentOverview.taxes': 'Taxes & Fees',
  'paymentOverview.cityTax': { one: 'City Tax ({count} person)', other: 'City Tax ({count} persons)' },

  'payment.title': 'Payment',
  'payment.instruction': 'Follow the instructions on the payment terminal which you can find on the right.',
  'payment.terminal': 'Payment terminal on the right',
  'payment.processing': 'Processing payment…',
  'payment.declined': 'Your payment was declined. Please try again.',
  'payment.cancelled': 'The payment was cancelled. Please try again.',
  'payment.approved': 'Payment successful',

  'help.link': 'I need help',
  'help.title': 'I need help',
  'help.message':
    'Here we should briefly explain what you can do if something is not working for you or you just cannot figure it out. This means you can ask for help from a host at the counter. No worries, it will be resolved easily',

  'roomKey.title': 'Let’s get\nyour room key',
  'roomKey.take': 'Take a key card',
  'roomKey.place': 'Place it here',
  'roomKey.failed': 'Something went wrong with the key card. Please place it again.',
  'roomKey.titleAgain': 'You know the drill\nby now',
  'roomKey.room': 'Room {room}',

  'keyCard.roomNumber': 'Room number',

  'anotherKey.title': 'Need another\nroom key?',
  'anotherKey.yes': 'I need another key',
  'anotherKey.no': 'One card is enough',

  'keyReady.title': 'Your key is ready',
  'keyReady.titlePlural': 'Your keys are ready',
  'keyReady.pocket': 'Your stay, in your pocket',
  'keyReady.roomDetails': 'View room details',
  'keyReady.breakfast': 'Check breakfast times',
  'keyReady.explore': 'Explore the hotel',
  'keyReady.emailed': 'We’ve also sent the link to your email',
  'keyReady.qr': 'QR code with your room details, breakfast times and hotel guide',
  'keyReady.finalize': 'Finalize check-in',

  'idle.title': 'Still with us?',
  'idle.message': 'It looks like you’ve stepped away.\nFor your privacy, we’ll end this check-in shortly.',
  'idle.stay': "I'm still here",
} as const satisfies Record<string, Entry>

export type StringKey = keyof typeof en
