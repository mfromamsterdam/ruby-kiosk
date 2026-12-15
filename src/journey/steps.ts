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
  'anotherKey',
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
  anotherKey: 'Need another room key?',
  end: 'Your key is ready (end)',
}

export type TopBarItem = 'back' | 'language' | 'close'

/** Which controls the top bar shows per step. Booking overview got back + language too (Mark, 2026-12-15). */
export function topBarItems(step: Step): readonly TopBarItem[] {
  switch (step) {
    case 'screensaver':
    case 'intro':
      return []
    case 'roomKey':
    case 'anotherKey':
    case 'end':
      // Figma 04: no back — once a key is being made, the check-in is committed.
      return ['language', 'close']
    default:
      return ['back', 'language', 'close']
  }
}

/** The check-in from first to last screen; the progress line counts through these. */
const CHECK_IN_STEPS: readonly Step[] = [
  'findBooking',
  'bookingDetails',
  'billing',
  'aboutYou',
  'greenOption',
  'paymentOverview',
  'payment',
  'roomKey',
  'end',
]

/**
 * How far along the check-in the guest is (0–1): the n-th of 9 check-in screens is n/9 done.
 * Before the check-in (screensaver, bell) it is 0. Billing ≈ 0.33 and Room key ≈ 0.89, close to
 * Figma's 60/197 and 178/198. Prepaid guests skip Payment, so their line jumps one step.
 */
export function journeyProgress(step: Step): number {
  // "Need another room key?" (and the second key) belong to the Room key step: same progress.
  const index = CHECK_IN_STEPS.indexOf(step === 'anotherKey' ? 'roomKey' : step)
  return index < 0 ? 0 : (index + 1) / CHECK_IN_STEPS.length
}

/** The thin progress line in the top bar (0–1), or null on screens where Figma shows none. */
export function topBarProgress(step: Step): number | null {
  switch (step) {
    case 'billing':
    case 'aboutYou':
    case 'greenOption':
    case 'paymentOverview':
    case 'payment':
    case 'roomKey':
    case 'anotherKey':
      return journeyProgress(step)
    default:
      return null
  }
}

/**
 * What happens on each step when nobody touches the kiosk for a while:
 * - 'none': nothing (the screensaver is the idle state)
 * - 'quiet': straight back to the screensaver, no warning (the bell screen: no check-in started yet)
 * - 'warn': the "Still with us?" countdown, then back to the screensaver. Also on End, so a guest
 *   has time to find their phone for the QR code or note the room number (Mark, 2026-12-14).
 */
export function idleBehaviour(step: Step): 'none' | 'quiet' | 'warn' {
  switch (step) {
    case 'screensaver':
      return 'none'
    case 'intro':
      return 'quiet'
    default:
      return 'warn'
  }
}
