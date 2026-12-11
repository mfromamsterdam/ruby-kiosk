/**
 * Every screen in the check-in flow, in flowchart order.
 * Adding a screen = add it here, add a rule in rules.ts, add its view in App's screen map.
 */
export const STEPS = [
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
  intro: 'Intro',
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
    case 'intro':
    case 'end':
      return []
    case 'bookingDetails':
      return ['close']
    default:
      return ['back', 'language', 'close']
  }
}

/**
 * The thin progress line in the top bar (0–1), or null where Figma has none.
 * Figma shows 60 of 197 px on both Data collection screens; other screens follow later.
 */
export function topBarProgress(step: Step): number | null {
  switch (step) {
    case 'billing':
    case 'aboutYou':
      return 60 / 197
    default:
      return null
  }
}

/** Steps where "Are you still there?" does not run: Intro is the idle state, End returns on its own. */
export function isExemptFromIdleTimeout(step: Step): boolean {
  return step === 'intro' || step === 'end'
}
