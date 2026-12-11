import { create } from 'zustand'
import { CANVAS } from './kioskConfig'

interface CanvasState {
  /** How much the 820 × 1180 canvas is scaled to fit the window (1 on the iPad Air). */
  scale: number
  /** Canvas pixels covered by the on-screen keyboard (0 when closed). */
  keyboardOverlap: number
  measure: () => void
}

/**
 * The real size of the app window.
 *
 * iPadOS quirk: a home-screen app that draws behind the status bar
 * (black-translucent) reports a window about 32 pt shorter than the screen.
 * In that mode we use the full screen size instead, so the 820 × 1180
 * canvas fills the iPad Air exactly.
 */
export function appSize(): { width: number; height: number } {
  if (typeof window === 'undefined') return { width: CANVAS.width, height: CANVAS.height }
  let width = window.innerWidth
  let height = window.innerHeight
  const isStandalone =
    (navigator as Navigator & { standalone?: boolean }).standalone === true ||
    window.matchMedia?.('(display-mode: standalone)').matches === true
  if (isStandalone) {
    const short = Math.min(window.screen.width, window.screen.height)
    const long = Math.max(window.screen.width, window.screen.height)
    const isPortrait = height >= width
    width = Math.max(width, isPortrait ? short : long)
    height = Math.max(height, isPortrait ? long : short)
  }
  return { width, height }
}

function currentScale(): number {
  const { width, height } = appSize()
  return Math.min(width / CANVAS.width, height / CANVAS.height)
}

/** Expose the real window size to CSS (--app-width / --app-height). */
function applyAppSize(): void {
  const { width, height } = appSize()
  document.documentElement.style.setProperty('--app-width', `${width}px`)
  document.documentElement.style.setProperty('--app-height', `${height}px`)
}

/**
 * Canvas geometry, shared so screens can react to the keyboard.
 * iPadOS doesn't resize the page when the keyboard opens; it only shrinks
 * the "visual viewport". We read that and convert it to canvas pixels.
 */
export const useCanvas = create<CanvasState>()((set) => ({
  scale: currentScale(),
  keyboardOverlap: 0,
  measure: () => {
    applyAppSize()
    const scale = currentScale()
    const viewport = window.visualViewport
    let keyboardOverlap = 0
    if (viewport) {
      const keyboardTop = viewport.offsetTop + viewport.height
      const canvasBottom = appSize().height / 2 + (CANVAS.height * scale) / 2
      keyboardOverlap = Math.max(0, canvasBottom - keyboardTop) / scale
      // Ignore tiny differences (toolbars, rounding).
      if (keyboardOverlap < 40) keyboardOverlap = 0
    }
    set({ scale, keyboardOverlap })
  },
}))

/** Start measuring. Called once at launch. */
export function installCanvasMeasuring(): void {
  const { measure } = useCanvas.getState()
  measure()
  window.addEventListener('resize', measure)
  window.addEventListener('orientationchange', measure)
  window.visualViewport?.addEventListener('resize', measure)
  // iPadOS sometimes scrolls the whole page to reveal a focused field.
  // The kiosk never scrolls as a page, so put it straight back.
  window.visualViewport?.addEventListener('scroll', () => {
    if (window.scrollY !== 0 || window.scrollX !== 0) window.scrollTo(0, 0)
    measure()
  })
}
