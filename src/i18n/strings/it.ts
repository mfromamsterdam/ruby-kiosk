import type { StringKey } from './en'
import type { Entry } from './types'

/** Italian (draft, needs native review). */
export const it: Partial<Record<StringKey, Entry>> = {
  'common.back': 'Indietro',
  'common.continue': 'Continua',
  'common.close': 'Chiudi',
  'common.retry': 'Riprova',
  'common.done': 'Fine',

  'language.title': 'Scegli la lingua',
  'language.other': 'Altro',

  'intro.title': 'Suona per\nil check-in',
  'intro.press': 'Premi',
  'intro.hint': 'Tocca ovunque per iniziare',

  'findBooking.title': 'a che nome è la tua prenotazione?',
  'findBooking.lastName': 'Cognome',
  'findBooking.submit': 'Trova prenotazione',
  'findBooking.emptyError': 'Inserisci il tuo cognome.',
  'findBooking.notFound': 'Non abbiamo trovato prenotazioni con questo nome.',
  'findBooking.multiple': 'Abbiamo trovato più prenotazioni. Qual è la tua?',

  'booking.bookedBy': 'Prenotato da',
  'booking.nights': { one: '{count} notte', other: '{count} notti' },
  'booking.rooms': { one: '{count} camera', other: '{count} camere' },
  'booking.guests': { one: '{count} ospite', other: '{count} ospiti' },
  'booking.dogs': { one: '{count} cane', other: '{count} cani' },
  'booking.checkIn': 'Check-in',
  'booking.checkOut': 'Check-out',
  'booking.from': 'dalle {time}',
  'booking.until': 'entro le {time}',
  'booking.openBalance': 'Saldo aperto:',
  'booking.breakfastNotAdded': 'Colazione non ancora aggiunta',
  'booking.breakfastIncluded': 'Colazione inclusa',
  'booking.continue': 'Continua il check-in',
  'booking.notMine': 'Non è la mia prenotazione',

  'dialog.ok': 'Ok, capito',
  'dialog.balance.title': 'Saldo aperto',
  'dialog.balance.message':
    'Qui spieghiamo brevemente quando può esserci un saldo aperto da pagare e in quale momento del check-in lo pagherai.',
  'dialog.balance.roomTotal': 'Totale camera',
  'dialog.balance.paid': 'Già pagato',
  'dialog.balance.cityTax': 'Tassa di soggiorno',
  'dialog.balance.remaining': 'Da pagare',
  'dialog.breakfast.title': 'Colazione',
  'dialog.breakfast.message':
    'Al momento la colazione non è inclusa. Qui spieghiamo cosa puoi fare se desideri comunque aggiungerla. All’inizio dovrai chiedere a un membro dello staff, più avanti potrai aggiungerla tu stesso durante il check-in.',

  'dataCollection.title': 'I tuoi dati',

  'greenOption.title': 'Niente pulizia,\naiuta il pianeta?',
  'greenOption.yes': 'Sì, niente pulizia',
  'greenOption.no': 'No, grazie',

  'paymentOverview.title': 'Riepilogo pagamento',
  'paymentOverview.total': 'Totale da pagare',
  'paymentOverview.nothingDue': 'È già tutto pagato.',
  'paymentOverview.pay': 'Paga {amount}',

  'payment.title': 'Avvicina la carta\nal terminale',
  'payment.processing': 'Pagamento in corso…',
  'payment.declined': 'Il pagamento è stato rifiutato.',
  'payment.cancelled': 'Il pagamento è stato annullato.',
  'payment.approved': 'Pagamento riuscito',

  'roomKey.title': 'Appoggia la chiave\nsul lettore',
  'roomKey.encoding': 'Stiamo preparando la tua chiave…',
  'roomKey.failed': 'Si è verificato un problema con la chiave.',
  'roomKey.done': 'La tua chiave è pronta',
  'roomKey.room': 'Camera {room}',

  'end.title': 'Buon soggiorno,\n{name}',

  'idle.title': 'Ci sei ancora?',
  'idle.message': 'Per la tua privacy, tra poco ricominceremo.',
  'idle.stay': 'Sono ancora qui',
}
