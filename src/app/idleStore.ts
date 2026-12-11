import { create } from 'zustand'
import { isExemptFromIdleTimeout } from '../journey/steps'
import { useJourney } from '../journey/journeyStore'
import { useDemo } from '../services/mocks/demoStore'
import { KIOSK_CONFIG } from './kioskConfig'

interface IdleState {
  isWarningVisible: boolean
  secondsRemaining: number
  /** Screens set this while waiting on hardware (card terminal, key encoder). */
  isSuspended: boolean
  lastActivity: number
  registerActivity: () => void
  setSuspended: (suspended: boolean) => void
  tick: () => void
}

/**
 * Resets the kiosk when a guest walks away: after a minute without a touch
 * the warning appears, after 15 more seconds the session is wiped.
 */
export const useIdle = create<IdleState>()((set, get) => ({
  isWarningVisible: false,
  secondsRemaining: 0,
  isSuspended: false,
  lastActivity: Date.now(),

  registerActivity: () => set({ lastActivity: Date.now(), isWarningVisible: false }),
  setSuspended: (isSuspended) => set({ isSuspended, lastActivity: Date.now() }),

  tick: () => {
    const { isSuspended, lastActivity } = get()
    const step = useJourney.getState().currentStep
    const paused = !useDemo.getState().idleTimeoutEnabled || isSuspended || isExemptFromIdleTimeout(step)
    if (paused) {
      set({ lastActivity: Date.now(), isWarningVisible: false })
      return
    }
    const idleFor = Date.now() - lastActivity
    const limit = KIOSK_CONFIG.idleTimeout + KIOSK_CONFIG.idleWarningDuration
    if (idleFor >= limit) {
      set({ isWarningVisible: false, lastActivity: Date.now() })
      useJourney.getState().restart()
    } else if (idleFor >= KIOSK_CONFIG.idleTimeout) {
      set({ isWarningVisible: true, secondsRemaining: Math.ceil((limit - idleFor) / 1000) })
    }
  },
}))

/** Start watching for touches. Called once at launch. */
export function installIdleMonitor(): void {
  const { registerActivity, tick } = useIdle.getState()
  window.addEventListener('pointerdown', registerActivity, { capture: true, passive: true })
  window.addEventListener('keydown', registerActivity, { capture: true, passive: true })
  window.setInterval(tick, 1000)
}
