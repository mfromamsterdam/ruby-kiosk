import { create } from 'zustand'
import { idleBehaviour } from '../journey/steps'
import { useJourney } from '../journey/journeyStore'
import { useDemo } from '../services/mocks/demoStore'
import { KIOSK_CONFIG } from './kioskConfig'

/** How often the idle clock is checked (only to notice that the minute is up). */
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

/** The running countdown, if any. */
let countdown: { startedAt: number; timer: number } | null = null

function stopCountdown(): void {
  if (countdown) window.clearTimeout(countdown.timer)
  countdown = null
}

/**
 * The countdown runs on its own clock, anchored to the moment the warning appears:
 * number n shows at exactly start + (15 − n) seconds. Each step is planned from that
 * anchor (not from the previous step), so the flips stay exactly one second apart and
 * small timer delays never add up. One second after 0 the check-in ends.
 */
function startCountdown(): void {
  stopCountdown()
  const startedAt = Date.now()
  const schedule = (step: number) => {
    const at = startedAt + step * 1000
    const timer = window.setTimeout(() => {
      if (!countdown || countdown.startedAt !== startedAt) return
      const remaining = WARNING_SECONDS - step
      if (remaining < 0) {
        stopCountdown()
        useIdle.setState({ isWarningVisible: false, lastActivity: Date.now() })
        useJourney.getState().restart()
        return
      }
      useIdle.setState({ secondsRemaining: remaining })
      schedule(step + 1)
    }, Math.max(0, at - Date.now()))
    countdown = { startedAt, timer }
  }
  useIdle.setState({ isWarningVisible: true, secondsRemaining: WARNING_SECONDS })
  schedule(1)
}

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

  registerActivity: () => {
    stopCountdown()
    set({ lastActivity: Date.now(), isWarningVisible: false })
  },
  setSuspended: (isSuspended) => {
    stopCountdown()
    set({ isSuspended, lastActivity: Date.now(), isWarningVisible: false })
  },

  tick: () => {
    const { isSuspended, lastActivity } = get()
    const step = useJourney.getState().currentStep
    const behaviour = idleBehaviour(step)
    if (!useDemo.getState().idleTimeoutEnabled || isSuspended || behaviour === 'none') {
      stopCountdown()
      set({ lastActivity: Date.now(), isWarningVisible: false })
      return
    }
    if (countdown) return // already counting down
    if (Date.now() - lastActivity < KIOSK_CONFIG.idleTimeout) return

    if (behaviour === 'quiet') {
      set({ lastActivity: Date.now() })
      useJourney.getState().restart()
      return
    }
    startCountdown()
  },
}))

/** Start watching for touches. Called once at launch. */
export function installIdleMonitor(): void {
  const { registerActivity, tick } = useIdle.getState()
  window.addEventListener('pointerdown', registerActivity, { capture: true, passive: true })
  window.addEventListener('keydown', registerActivity, { capture: true, passive: true })
  window.setInterval(tick, TICK_MS)
}
