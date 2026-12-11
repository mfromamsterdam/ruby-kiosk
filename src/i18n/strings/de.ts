import type { StringKey } from './en'
import type { Entry } from './types'

/** German (draft, needs native review). */
export const de: Partial<Record<StringKey, Entry>> = {
  'common.back': 'Zurück',
  'common.continue': 'Weiter',
  'common.close': 'Schließen',
  'common.retry': 'Erneut versuchen',
  'common.done': 'Fertig',

  'language.title': 'Sprache wählen',
  'language.other': 'Andere',

  'intro.title': 'Zum Check-in\nklingeln',
  'intro.press': 'Drücken',
  'intro.hint': 'Tippen Sie irgendwo, um zu beginnen',

  'findBooking.title': 'auf welchen namen läuft ihre buchung?',
  'findBooking.lastName': 'Nachname',
  'findBooking.submit': 'Buchung finden',
  'findBooking.emptyError': 'Bitte geben Sie Ihren Nachnamen ein.',
  'findBooking.notFound': 'Wir konnten keine Buchung unter diesem Namen finden.',
  'findBooking.multiple': 'Wir haben mehrere Buchungen gefunden. Welche ist Ihre?',

  'booking.bookedBy': 'Gebucht von',
  'booking.nights': { one: '{count} Nacht', other: '{count} Nächte' },
  'booking.rooms': { one: '{count} Zimmer', other: '{count} Zimmer' },
  'booking.guests': { one: '{count} Gast', other: '{count} Gäste' },
  'booking.dogs': { one: '{count} Hund', other: '{count} Hunde' },
  'booking.checkIn': 'Check-in',
  'booking.checkOut': 'Check-out',
  'booking.from': 'ab {time}',
  'booking.until': 'bis {time}',
  'booking.openBalance': 'Offener Betrag:',
  'booking.breakfastNotAdded': 'Frühstück noch nicht hinzugefügt',
  'booking.breakfastIncluded': 'Frühstück inklusive',
  'booking.continue': 'Check-in fortsetzen',
  'booking.notMine': 'Nicht meine Buchung',

  'dialog.ok': 'Alles klar',
  'dialog.balance.title': 'Offener Betrag',
  'dialog.balance.message':
    'Hier erklären wir kurz, wann ein offener Betrag entstehen kann, den Sie noch bezahlen müssen, und an welcher Stelle des Check-ins Sie ihn bezahlen.',
  'dialog.balance.roomTotal': 'Zimmerpreis',
  'dialog.balance.paid': 'Bereits bezahlt',
  'dialog.balance.cityTax': 'Kurtaxe',
  'dialog.balance.remaining': 'Noch zu zahlen',
  'dialog.breakfast.title': 'Frühstück',
  'dialog.breakfast.message':
    'In Ihrer Buchung ist derzeit kein Frühstück enthalten. Hier erklären wir, was Sie tun können, wenn Sie doch Frühstück möchten. Anfangs heißt das, eine Mitarbeiterin oder einen Mitarbeiter zu fragen – später können Sie es während des Check-ins selbst hinzufügen.',

  'dataCollection.title': 'Ihre Angaben',

  'greenOption.title': 'Reinigung auslassen,\nUmwelt schonen?',
  'greenOption.yes': 'Ja, ohne Reinigung',
  'greenOption.no': 'Nein, danke',

  'paymentOverview.title': 'Zahlungsübersicht',
  'paymentOverview.total': 'Zu zahlender Betrag',
  'paymentOverview.nothingDue': 'Es ist bereits alles bezahlt.',
  'paymentOverview.pay': '{amount} bezahlen',

  'payment.title': 'Karte an das\nTerminal halten',
  'payment.processing': 'Zahlung wird verarbeitet…',
  'payment.declined': 'Ihre Zahlung wurde abgelehnt.',
  'payment.cancelled': 'Die Zahlung wurde abgebrochen.',
  'payment.approved': 'Zahlung erfolgreich',

  'roomKey.title': 'Schlüsselkarte auf\ndas Lesegerät legen',
  'roomKey.encoding': 'Ihr Schlüssel wird vorbereitet…',
  'roomKey.failed': 'Mit der Schlüsselkarte ist etwas schiefgelaufen.',
  'roomKey.done': 'Ihr Schlüssel ist bereit',
  'roomKey.room': 'Zimmer {room}',

  'end.title': 'Schönen Aufenthalt,\n{name}',

  'idle.title': 'Sind Sie noch da?',
  'idle.message': 'Zum Schutz Ihrer Daten beginnen wir gleich von vorne.',
  'idle.stay': 'Ich bin noch da',
}
