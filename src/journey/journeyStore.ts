import { create } from 'zustand'
import { useLanguage } from '../i18n/languageStore'
import { useSession } from '../session/sessionStore'
import { canGoBack as canGoBackRule, nextStep } from './rules'
import type { Step } from './steps'

interface JourneyState {
  currentStep: Step
  /** Screens visited so far, oldest first. Used for the back button. */
  history: Step[]
  /** Move to the next step, if the rules allow it. */
  advance: () => void
  goBack: () => void
  /** Wipe everything and return to the Intro, ready for the next guest. */
  restart: () => void
  /** Demo panel only: jump straight to a step, bypassing the rules. */
  debugJump: (step: Step) => void
}

export const useJourney = create<JourneyState>()((set, get) => ({
  currentStep: 'intro',
  history: [],

  advance: () => {
    const { currentStep, history } = get()
    const next = nextStep(currentStep, useSession.getState())
    if (next) set({ currentStep: next, history: [...history, currentStep] })
  },

  goBack: () => {
    const { currentStep, history } = get()
    const previous = history.at(-1)
    if (!previous || !canGoBackRule(currentStep, useSession.getState())) return
    set({ currentStep: previous, history: history.slice(0, -1) })
  },

  restart: () => {
    useSession.getState().reset()
    useLanguage.getState().reset()
    set({ currentStep: 'intro', history: [] })
  },

  debugJump: (step) => {
    if (step === 'intro') return get().restart()
    set((state) => ({ currentStep: step, history: [...state.history, state.currentStep] }))
  },
}))

/** Whether the back button should show right now. */
export function useCanGoBack(): boolean {
  const step = useJourney((s) => s.currentStep)
  const hasHistory = useJourney((s) => s.history.length > 0)
  const session = useSession()
  return hasHistory && canGoBackRule(step, session)
}
