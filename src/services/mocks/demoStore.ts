import { create } from 'zustand'

export type PaymentOutcome = 'approve' | 'decline' | 'cancel'
export type KeyCardOutcome = 'success' | 'fail'

interface DemoState {
  /** What the simulated card terminal does next. */
  paymentOutcome: PaymentOutcome
  /** What the simulated key encoder does next. */
  keyCardOutcome: KeyCardOutcome
  /** Skip realistic waiting times (automated tests). */
  fastMode: boolean
  /** "Are you still there?" timeout on or off. */
  idleTimeoutEnabled: boolean
  set: (changes: Partial<Omit<DemoState, 'set'>>) => void
}

/** Automated browsers (Playwright) get fast mode and no idle timeout. */
const isAutomated = typeof navigator !== 'undefined' && navigator.webdriver === true

/** Switches for demos and testing, changed from the hidden demo panel. */
export const useDemo = create<DemoState>()((set) => ({
  paymentOutcome: 'approve',
  keyCardOutcome: 'success',
  fastMode: isAutomated,
  idleTimeoutEnabled: !isAutomated,
  set: (changes) => set(changes),
}))

/** Waits like a real device would, unless fast mode is on. */
export function simulateDelay(ms: number): Promise<void> {
  if (useDemo.getState().fastMode) return Promise.resolve()
  return new Promise((resolve) => setTimeout(resolve, ms))
}
