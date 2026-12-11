/**
 * Every screen in the check-in flow, in flowchart order.
 * Adding a screen = add it here, add a rule in rules.ts, add its view in App's screen map.
 */
export const STEPS = [
  'intro',
  'findBooking',
  'bookingDetails',
  'dataCollection',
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
  dataCollection: 'Data collection',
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

/** Steps where "Are you still there?" does not run: Intro is the idle state, End returns on its own. */
export function isExemptFromIdleTimeout(step: Step): boolean {
  return step === 'intro' || step === 'end'
}
