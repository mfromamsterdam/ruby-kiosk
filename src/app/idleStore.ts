import { create } from 'zustand'
import { idleBehaviour } from '../journey/steps'
import { useJourney } from '../journey/journeyStore'
import { useDemo } from '../services/mocks/demoStore'
import { KIOSK_CONFIG } from './kioskConfig'

/** How often the idle clock is checked. Under a second, so the countdown never skips a number. */
const TICK_MS = 200

interface IdleState {
  isWarningVisible: boolean
  /** The number on the flip card: 15 when the warning appears, down to 0. */
  secondsRemaining: number
  /** Screens set this while waiting on hardware (card terminal, key encoder). */
  isSuspended: boolean
  lastActivity: number
  registerActivity: () => void
  setSuspended: (suspended: boolean) => void
  tick: () => void
}

const WARNING_SECONDS = Math.round(KIOSK_CONFIG.idleWarningDuration / 1000)

/**
 * Resets the kiosk when a guest walks away. During a check-in: after a minute without
 * a touch the "Still with us?" card counts down 15 … 0; one second after 0 the session
 * is wiped and the screensaver returns. On the bell screen it goes back to the
 * screensaver quietly (nothing to lose yet). See idleBehaviour() in journey/steps.ts.
 */
export const useIdle = create<IdleState>()((set, get) => ({
  isWarningVisible: false,
  secondsRemaining: WARNING_SECONDS,
  isSuspended: false,
  lastActivity: Date.now(),

  registerActivity: () => set({ lastActivity: Date.now(), isWarningVisible: false }),
  setSuspended: (isSuspended) => set({ isSuspended, lastActivity: Date.now() }),

  tick: () => {
    const { isSuspended, lastActivity, isWarningVisible, secondsRemaining } = get()
    const step = useJourney.getState().currentStep
    const behaviour = idleBehaviour(step)
    if (!useDemo.getState().idleTimeoutEnabled || isSuspended || behaviour === 'none') {
      set({ lastActivity: Date.now(), isWarningVisible: false })
      return
    }
    const idleFor = Date.now() - lastActivity
    if (idleFor < KIOSK_CONFIG.idleTimeout) return

    if (behaviour === 'quiet') {
      set({ lastActivity: Date.now() })
      useJourney.getState().restart()
      return
    }

    const remaining = WARNING_SECONDS - Math.floor((idleFor - KIOSK_CONFIG.idleTimeout) / 1000)
    if (remaining < 0) {
      set({ isWarningVisible: false, lastActivity: Date.now() })
      useJourney.getState().restart()
    } else if (!isWarningVisible || remaining !== secondsRemaining) {
      set({ isWarningVisible: true, secondsRemaining: remaining })
    }
  },
}))

/** Start watching for touches. Called once at launch. */
export function installIdleMonitor(): void {
  const { registerActivity, tick } = useIdle.getState()
  window.addEventListener('pointerdown', registerActivity, { capture: true, passive: true })
  window.addEventListener('keydown', registerActivity, { capture: true, passive: true })
  window.setInterval(tick, TICK_MS)
}
