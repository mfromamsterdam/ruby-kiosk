/**
 * Every screen in the check-in flow, in flowchart order.
 * Adding a screen = add it here, add a rule in rules.ts, add its view in App's screen map.
 */
export const STEPS = [
  'screensaver',
  'intro',
  'findBooking',
  'bookingDetails',
  'billing',
  'aboutYou',
  'greenOption',
  'paymentOverview',
  'payment',
  'roomKey',
  'end',
] as const

export type Step = (typeof STEPS)[number]

/** Names for the demo panel and docs (not shown to guests). */
export const STEP_NAMES: Record<Step, string> = {
  screensaver: 'Screensaver',
  intro: 'Intro (bell)',
  findBooking: 'Find booking',
  bookingDetails: 'Booking details',
  billing: 'Data collection · Billing',
  aboutYou: 'Data collection · About you + signature',
  greenOption: 'Green option',
  paymentOverview: 'Total payment overview',
  payment: 'Payment',
  roomKey: 'Room key',
  end: 'End screen',
}

export type TopBarItem = 'back' | 'language' | 'close'

/** Which controls the top bar shows per step. Figma: Find booking has all three, Booking overview only close. */
export function topBarItems(step: Step): readonly TopBarItem[] {
  switch (step) {
    case 'screensaver':
    case 'intro':
    case 'end':
      return []
    case 'bookingDetails':
      return ['close']
    case 'roomKey':
      // Figma 04: no back — once a key is being made, the check-in is committed.
      return ['language', 'close']
    default:
      return ['back', 'language', 'close']
  }
}

/**
 * The thin progress line in the top bar (0–1), or null where Figma has none.
 * Figma: 60 of 197 px on the Data collection screens; 178 of 200 px from Green option to Room key.
 */
export function topBarProgress(step: Step): number | null {
  switch (step) {
    case 'billing':
    case 'aboutYou':
      return 60 / 197
    case 'greenOption':
    case 'paymentOverview':
    case 'payment':
    case 'roomKey':
      return 178 / 198
    default:
      return null
  }
}

/**
 * What happens on each step when nobody touches the kiosk for a while:
 * - 'none': nothing (the screensaver is the idle state; End returns on its own)
 * - 'quiet': straight back to the screensaver, no warning (the bell screen: no check-in started yet)
 * - 'warn': the "Still with us?" countdown, then back to the screensaver
 */
export function idleBehaviour(step: Step): 'none' | 'quiet' | 'warn' {
  switch (step) {
    case 'screensaver':
    case 'end':
      return 'none'
    case 'intro':
      return 'quiet'
    default:
      return 'warn'
  }
}
